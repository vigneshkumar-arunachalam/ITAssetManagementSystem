const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'https://office365.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: false, // true only for port 465, false for port 587 (STARTTLS)
  requireTLS: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    minVersion: 'TLSv1.2',
  },
});

const priorityMap = { 1: 'High', 2: 'Medium', 3: 'Low' };

async function sendTicketCreatedEmails({ ticket, raiser, assignee, category, subCategory, issueType, location }) {
  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.error('❌ Email skipped: SMTP_USER or SMTP_PASS is missing in .env');
      return;
    }

    const ticketNo = ticket.ticketNumber || `TKT-${ticket.id}`;
    const priorityText = priorityMap[ticket.ITPriorityId] || 'Medium';
    const slaDateText = ticket.ITClosingDate ? String(ticket.ITClosingDate).slice(0, 10) : '—';
    const issueSummary =
      issueType?.issueTypeName || ticket.generalRequirement || ticket.remark || 'IT Support Request';

    const detailsTable = `
      <table style="border-collapse:collapse;width:100%;max-width:600px;font-family:Arial,sans-serif;font-size:13px;">
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Ticket ID</td><td style="padding:8px;border:1px solid #ddd;">${ticketNo}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Category</td><td style="padding:8px;border:1px solid #ddd;">${category?.categoryName || '—'}${subCategory?.subCategoryName ? ` / ${subCategory.subCategoryName}` : ''}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Issue / Subject</td><td style="padding:8px;border:1px solid #ddd;">${issueSummary}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Remarks</td><td style="padding:8px;border:1px solid #ddd;">${ticket.remark || ticket.generalRequirement || '—'}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Priority</td><td style="padding:8px;border:1px solid #ddd;">${priorityText}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Location</td><td style="padding:8px;border:1px solid #ddd;">${location?.locationName || '—'}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">SLA Closing Date</td><td style="padding:8px;border:1px solid #ddd;">${slaDateText}</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Raised By</td><td style="padding:8px;border:1px solid #ddd;">${raiser?.employeeName || '—'} (${raiser?.employeeCode || ''})</td></tr>
        <tr><td style="padding:8px;border:1px solid #ddd;background:#f8fafc;font-weight:bold;">Assigned IT Engineer</td><td style="padding:8px;border:1px solid #ddd;">${assignee?.employeeName || 'Unassigned'}</td></tr>
      </table>
    `;

    const mailTasks = [];

    // 1. Email to Ticket Raiser
    if (raiser?.email) {
      mailTasks.push({
        recipient: raiser.email,
        promise: transporter.sendMail({
          from: `"CACPL IT Helpdesk" <${process.env.SMTP_USER}>`,
          to: raiser.email,
          subject: `[IT Helpdesk] Ticket Created: ${ticketNo} - ${issueSummary}`,
          html: `
            <p style="font-family:Arial,sans-serif;font-size:14px;">Dear <strong>${raiser.employeeName}</strong>,</p>
            <p style="font-family:Arial,sans-serif;font-size:13px;">Your IT Helpdesk ticket has been logged and assigned to <strong>${assignee?.employeeName || 'the IT Team'}</strong>.</p>
            ${detailsTable}
            <p style="font-family:Arial,sans-serif;font-size:12px;color:#64748b;margin-top:16px;">This is an automated notification from CACPL IT Helpdesk.</p>
          `,
        }),
      });
    }

    // 2. Email to Assigned IT Engineer
    if (assignee?.email) {
      mailTasks.push({
        recipient: assignee.email,
        promise: transporter.sendMail({
          from: `"CACPL IT Helpdesk" <${process.env.SMTP_USER}>`,
          to: assignee.email,
          subject: `[Action Required] New Ticket Assigned: ${ticketNo} (${priorityText})`,
          html: `
            <p style="font-family:Arial,sans-serif;font-size:14px;">Dear <strong>${assignee.employeeName}</strong>,</p>
            <p style="font-family:Arial,sans-serif;font-size:13px;">A new IT Helpdesk ticket has been assigned to you. Please resolve it on or before <strong>${slaDateText}</strong>.</p>
            ${detailsTable}
            <p style="font-family:Arial,sans-serif;font-size:12px;color:#64748b;margin-top:16px;">Please update the ticket status in the IT Helpdesk portal.</p>
          `,
        }),
      });
    }

    if (mailTasks.length === 0) {
      console.warn('⚠️ No valid recipient emails found for ticket:', ticketNo, {
        raiserEmail: raiser?.email,
        assigneeEmail: assignee?.email,
      });
      return;
    }

    const results = await Promise.allSettled(mailTasks.map((t) => t.promise));
    results.forEach((result, index) => {
      const recipient = mailTasks[index].recipient;
      if (result.status === 'fulfilled') {
        console.log(`✅ Ticket email sent to ${recipient}:`, result.value.messageId);
      } else {
        console.error(`❌ Ticket email failed for ${recipient}:`, result.reason?.message || result.reason);
      }
    });
  } catch (err) {
    console.error('❌ Error sending ticket creation email:', err.message);
  }
}

async function sendPasswordResetOtpEmail({ employeeName, employeeCode, email, otp }) {
  await transporter.sendMail({
    from: `"CACPL IT Helpdesk" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `[CACPL AMS] Password Reset OTP: ${otp}`,
    html: `
      <div style="font-family:Arial,sans-serif;font-size:14px;color:#1e293b;max-width:480px;">
        <p>Dear <strong>${employeeName}</strong> (${employeeCode}),</p>
        <p>Use the 6-digit One-Time Password (OTP) below to reset your Asset &amp; IT Helpdesk portal password:</p>
        <div style="margin:18px 0;padding:14px 20px;background:#eff6ff;border:1px dashed #2563eb;border-radius:8px;text-align:center;font-size:26px;font-weight:bold;letter-spacing:6px;color:#1d4ed8;">
          ${otp}
        </div>
        <p style="font-size:12px;color:#64748b;">This OTP expires in <strong>10 minutes</strong>. If you did not request this reset, please ignore this email.</p>
      </div>
    `,
  });
}

module.exports = {
  sendTicketCreatedEmails,
  sendPasswordResetOtpEmail,
};
