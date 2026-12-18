export const BLOOD_COMPATIBILITY = {
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'A-': ['A-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'AB+': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'AB-': ['A-', 'B-', 'AB-', 'O-'],
  'O+': ['O+', 'O-'],
  'O-': ['O-'],
};

export function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function calculateDistanceKm(loc1, loc2) {
  if (!loc1 || !loc2 || loc1.lat == null || loc1.lng == null || loc2.lat == null || loc2.lng == null) {
    return null;
  }
  const R = 6371;
  const dLat = toRad(loc2.lat - loc1.lat);
  const dLng = toRad(loc2.lng - loc1.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(loc1.lat)) *
      Math.cos(toRad(loc2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function estimateTravelTime(distanceKm) {
  if (distanceKm == null) return '20-30 mins';
  const mins = Math.max(10, Math.round((distanceKm / 25) * 60));
  return `${mins} mins`;
}

/**
 * Preliminary donor matching filter (Synopsis Section 1.4):
 * 1. Select donors matching the blood-group label (or compatible labels when compatibleMode=true)
 * 2. Keep active & available donors
 * 3. Compute approximate distance where location is available & consented, sort nearest to farthest
 */
export function filterAndSortDonors(
  donors,
  { bloodType, location, radiusKm = 50, onlyAvailable = true, compatibleMode = false } = {}
) {
  const allowedTypes = bloodType
    ? compatibleMode
      ? BLOOD_COMPATIBILITY[bloodType] || [bloodType]
      : [bloodType]
    : null;

  return donors
    .filter((donor) => {
      if (donor.isActive === false) return false;
      if (onlyAvailable && !donor.isAvailable) return false;
      if (allowedTypes && !allowedTypes.includes(donor.bloodType)) return false;

      if (location && radiusKm && donor.locationConsent !== false && donor.location) {
        const dist = calculateDistanceKm(location, donor.location);
        if (dist !== null && dist > radiusKm) return false;
      }
      return true;
    })
    .map((donor) => {
      const distance =
        location && donor.locationConsent !== false && donor.location
          ? calculateDistanceKm(location, donor.location)
          : null;
      return { donor, distance };
    })
    .sort((a, b) => {
      if (a.distance === null && b.distance === null) return 0;
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });
}
