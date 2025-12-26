import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  const hasEnquiryEmailSubject = await knex.schema.hasColumn('settings', 'enquiry_email_subject');
  const hasEnquiryEmailBody = await knex.schema.hasColumn('settings', 'enquiry_email_body');

  if (!hasEnquiryEmailSubject || !hasEnquiryEmailBody) {
    await knex.schema.alterTable('settings', (table) => {
      if (!hasEnquiryEmailSubject) {
        table.text('enquiry_email_subject').defaultTo('Product Enquiry: {PRODUCT_NAME}');
      }
      if (!hasEnquiryEmailBody) {
        table.text('enquiry_email_body').defaultTo(`<!DOCTYPE html>
<html>
<head><title>Product Enquiry</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <h2 style="color: #2563eb;">New Product Enquiry</h2>
    <p>You have received a new enquiry for:</p>
    <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <a href="{PRODUCT_URL}" style="color: #2563eb; text-decoration: none; font-size: 16px; font-weight: bold;">{PRODUCT_NAME}</a>
    </div>
    <h3>Customer Details:</h3>
    <p><strong>Name:</strong> {CUSTOMER_NAME}</p>
    <p><strong>Email:</strong> {CUSTOMER_EMAIL}</p>
    <p><strong>Phone:</strong> {CUSTOMER_PHONE}</p>
    <p><strong>Message:</strong><br>{CUSTOMER_MESSAGE}</p>
  </div>
</body>
</html>`);
      }
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable('settings', (table) => {
    table.dropColumn('enquiry_email_subject');
    table.dropColumn('enquiry_email_body');
  });
}
