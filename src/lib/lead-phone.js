export function normalizeSpanishLeadPhone(value) {
  const phone = value.trim();
  const digits = phone.replace(/[\s().-]/g, "");
  const international = digits.replace(/^00/, "+");

  if (/^\+[1-9]\d{1,14}$/.test(international)) return international;
  if (/^(?:34)?[6789]\d{8}$/.test(digits)) return `+34${digits.slice(-9)}`;

  return phone;
}
