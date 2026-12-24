export const agencyConfig = {
  name: "Bismillah Associates",
  tagline: "Real Estate & Property Consultants",
  whatsappDisplay: "+92 333 3243032",
  whatsappLinkNumber: "923333243032",
  email: "alsyedinbox@gmail.com",
  address:
    "X448+3GV, Gulshan-e-Kaneez Fatima, Gulzar E Hijri Scheme 33, Karachi, Pakistan",
  officeCoordinates: {
    latitude: 24.9563,
    longitude: 67.1531,
  },
  logoPath: "/ba-logo.png",
};

export function whatsappUrl(message: string) {
  return `https://wa.me/${agencyConfig.whatsappLinkNumber}?text=${encodeURIComponent(message)}`;
}
export const telephone = "tel:+" + agencyConfig.whatsappLinkNumber;
export const directions =
  "https://www.google.com/maps/dir/?api=1&destination=" +
  agencyConfig.officeCoordinates.latitude +
  "," +
  agencyConfig.officeCoordinates.longitude;
