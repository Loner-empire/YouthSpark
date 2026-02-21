// Email service

const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Send application notification to HR/Admin
const sendApplicationNotification = async ({ applicantName, applicantEmail, jobTitle, applicationId }) => {
    const transporter = createTransporter();
    
    const mailOptions = {
        from: `"Youth Spark Website" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
        subject: `New Job Application: ${jobTitle}`,
        html: `
            <h2>New Job Application Received</h2>
            <p><strong>Applicant:</strong> ${applicantName}</p>
            <p><strong>Email:</strong> ${applicantEmail}</p>
            <p><strong>Position:</strong> ${jobTitle}</p>
            <p><strong>Application ID:</strong> ${applicationId}</p>
            <p><strong>Submitted:</strong> ${new Date().toLocaleString()}</p>
            <hr>
            <p>Please log in to the admin dashboard to review this application.</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

// Send contact form notification
const sendContactNotification = async ({ name, email, subject, message }) => {
    const transporter = createTransporter();
    
    const mailOptions = {
        from: `"Youth Spark Website" <${process.env.EMAIL_USER}>`,
        to: process.env.ADMIN_EMAIL || process.env.EMAIL_USER,
        subject: `Contact Form: ${subject || 'New Message'}`,
        html: `
            <h2>New Contact Message</h2>
            <p><strong>From:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, '<br>')}</p>
            <hr>
            <p>Received: ${new Date().toLocaleString()}</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

// Send application status update to applicant
const sendStatusUpdate = async ({ applicantEmail, applicantName, jobTitle, status }) => {
    const transporter = createTransporter();
    
    const statusMessages = {
        pending: 'Your application has been received and is pending review.',
        reviewing: 'Your application is currently being reviewed.',
        shortlisted: 'Congratulations! You have been shortlisted for the position.',
        rejected: 'We regret to inform you that your application was not successful.',
        hired: 'Congratulations! We would like to offer you the position.'
    };
    
    const mailOptions = {
        from: `"Youth Spark" <${process.env.EMAIL_USER}>`,
        to: applicantEmail,
        subject: `Application Status Update: ${jobTitle}`,
        html: `
            <h2>Application Status Update</h2>
            <p>Dear ${applicantName},</p>
            <p>${statusMessages[status] || 'Your application status has been updated.'}</p>
            <p><strong>Position:</strong> ${jobTitle}</p>
            <p><strong>Status:</strong> ${status}</p>
            <hr>
            <p>Thank you for your interest in Youth Spark.</p>
        `
    };

    await transporter.sendMail(mailOptions);
};

module.exports = {
    sendApplicationNotification,
    sendContactNotification,
    sendStatusUpdate
};
