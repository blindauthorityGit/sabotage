import 'server-only';
export function newsletterConfigured() {
  return Boolean(process.env.BREVO_API_KEY && Number(process.env.BREVO_LIST_ID) > 0 && Number(process.env.BREVO_DOI_TEMPLATE_ID) > 0);
}
