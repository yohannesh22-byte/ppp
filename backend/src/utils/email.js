/**
 * utils/email.js — SendGrid email helper.
 * All outbound emails flow through this module for consistent
 * templating, error handling, and easy service swapping.
 */

const sgMail = require('@sendgrid/mail');

// SendGrid's client throws synchronously if the key is missing or not a
// string, which would otherwise crash the whole server at boot. Guard it so
// a missing key just disables email (scans still work, see below) instead
// of taking down the API.
const apiKey = process.env.SENDGRID_API_KEY;
const emailEnabled = typeof apiKey === 'string' && apiKey.trim().length > 0;

if (emailEnabled) {
  sgMail.setApiKey(apiKey);
} else {
  console.warn(
    '⚠️   SENDGRID_API_KEY is not set — scan notification emails are disabled. ' +
    'Set it in backend/.env to enable email alerts.'
  );
}

const FROM = {
  email: process.env.SENDGRID_FROM_EMAIL || 'noreply@inventorytracker.app',
  name: process.env.SENDGRID_FROM_NAME || 'Inventory Tracker',
};

/**
 * sendScanNotification
 * Notifies the store owner when a worker scans (checks out) an item.
 *
 * @param {object} opts
 * @param {string} opts.toEmail        - Owner's notification email
 * @param {string} opts.workerName     - Name of the worker who scanned
 * @param {string} opts.itemName       - Name of the scanned item
 * @param {string} opts.itemSku        - SKU of the scanned item
 * @param {number} opts.price          - Unit price
 * @param {number} opts.quantityBefore - Stock before scan
 * @param {number} opts.quantityAfter  - Stock after scan
 * @param {Date}   opts.scannedAt      - Scan timestamp
 * @returns {Promise<boolean>}          - true on success, false on failure
 */
const sendScanNotification = async (opts) => {
  const {
    toEmail,
    workerName,
    itemName,
    itemSku,
    price,
    quantityBefore,
    quantityAfter,
    scannedAt,
  } = opts;

  const formattedTime = new Date(scannedAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const stockWarning =
    quantityAfter === 0
      ? `<p style="color:#dc2626;font-weight:600;">⚠️ This item is now OUT OF STOCK.</p>`
      : quantityAfter <= 5
      ? `<p style="color:#d97706;font-weight:600;">⚠️ Stock is low (${quantityAfter} remaining).</p>`
      : '';

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);">
        <!-- Header -->
        <tr><td style="background:#18181b;padding:24px 32px;">
          <p style="margin:0;color:#ffffff;font-size:20px;font-weight:700;letter-spacing:-.3px;">
            📦 Inventory Tracker
          </p>
          <p style="margin:4px 0 0;color:#a1a1aa;font-size:13px;">Item Scan Notification</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:32px;">
          <p style="margin:0 0 20px;font-size:16px;color:#18181b;">
            <strong>${workerName}</strong> scanned an item at <strong>${formattedTime}</strong>.
          </p>
          <table width="100%" cellpadding="0" cellspacing="0"
            style="background:#f4f4f5;border-radius:8px;padding:20px;margin-bottom:20px;">
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#71717a;width:140px;">Item name</td>
              <td style="padding:6px 0;font-size:14px;color:#18181b;font-weight:600;">${itemName}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#71717a;">SKU</td>
              <td style="padding:6px 0;font-size:14px;color:#18181b;font-family:monospace;">${itemSku}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#71717a;">Unit price</td>
              <td style="padding:6px 0;font-size:14px;color:#18181b;">$${Number(price).toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#71717a;">Stock before</td>
              <td style="padding:6px 0;font-size:14px;color:#18181b;">${quantityBefore}</td>
            </tr>
            <tr>
              <td style="padding:6px 0;font-size:13px;color:#71717a;">Stock after</td>
              <td style="padding:6px 0;font-size:14px;color:#18181b;">${quantityAfter}</td>
            </tr>
          </table>
          ${stockWarning}
          <p style="margin:24px 0 0;font-size:12px;color:#a1a1aa;">
            This notification was sent automatically by Inventory Tracker.
            Log in to the owner portal to view full activity history.
          </p>
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#f4f4f5;padding:16px 32px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#a1a1aa;">
            © ${new Date().getFullYear()} Inventory Tracker · Boutique Store Management
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  try {
    if (!emailEnabled) {
      // No API key configured — skip sending but don't error the scan flow.
      return false;
    }

    await sgMail.send({
      to: toEmail,
      from: FROM,
      subject: `🔍 Item scanned: ${itemName} (${itemSku})`,
      html: htmlContent,
    });
    return true;
  } catch (err) {
    // Log the error but don't crash the scan flow
    console.error('SendGrid error:', err?.response?.body || err.message);
    return false;
  }
};

module.exports = { sendScanNotification };
