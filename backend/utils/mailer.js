const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: {
          name: process.env.BREVO_SENDER_NAME || 'KGS CRM',
          email: process.env.BREVO_FROM_EMAIL || 'harshavardhandevang@gmail.com'
        },
        to: [{ email: to }],
        subject,
        htmlContent: html || text
      })
    });

    const data = await response.json();
    if (response.ok && (data.messageId || response.status === 201 || response.status === 200)) {
      console.log('Brevo API Email sent successfully: %s', data.messageId || 'Success 201');
      return { success: true, messageId: data.messageId || 'api-success', accepted: [to] };
    } else {
      console.error('Brevo API Email failed:', response.status, data);
      return { success: false, error: data.message || JSON.stringify(data) };
    }
  } catch (error) {
    console.error('Brevo API Email sending exception:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendEmail };
