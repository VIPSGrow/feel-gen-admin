export const INDIAN_STATES = [
  { id: 1, name: "Andhra Pradesh" },
  { id: 2, name: "Arunachal Pradesh" },
  { id: 3, name: "Assam" },
  { id: 4, name: "Bihar" },
  { id: 5, name: "Chhattisgarh" },
  { id: 6, name: "Goa" },
  { id: 7, name: "Gujarat" },
  { id: 8, name: "Haryana" },
  { id: 9, name: "Himachal Pradesh" },
  { id: 10, name: "Jharkhand" },
  { id: 11, name: "Karnataka" },
  { id: 12, name: "Kerala" },
  { id: 13, name: "Madhya Pradesh" },
  { id: 14, name: "Maharashtra" },
  { id: 15, name: "Manipur" },
  { id: 16, name: "Meghalaya" },
  { id: 17, name: "Mizoram" },
  { id: 18, name: "Nagaland" },
  { id: 19, name: "Odisha" },
  { id: 20, name: "Punjab" },
  { id: 21, name: "Rajasthan" },
  { id: 22, name: "Sikkim" },
  { id: 23, name: "Tamil Nadu" },
  { id: 24, name: "Telangana" },
  { id: 25, name: "Tripura" },
  { id: 26, name: "Uttar Pradesh" },
  { id: 27, name: "Uttarakhand" },
  { id: 28, name: "West Bengal" },
  { id: 29, name: "Andaman and Nicobar Islands" },
  { id: 30, name: "Chandigarh" },
  { id: 31, name: "Dadra and Nagar Haveli and Daman and Diu" },
  { id: 32, name: "Delhi" },
  { id: 33, name: "Jammu and Kashmir" },
  { id: 34, name: "Ladakh" },
  { id: 35, name: "Lakshadweep" },
  { id: 36, name: "Puducherry" },
] as const;

export type IndianState = (typeof INDIAN_STATES)[number];

export const STATE_CITIES: Record<string, { id: number; name: string }[]> = {
  "Andhra Pradesh": [
    { id: 1, name: "Visakhapatnam" },
    { id: 2, name: "Vijayawada" },
    { id: 3, name: "Guntur" },
    { id: 4, name: "Nellore" },
    { id: 5, name: "Tirupati" },
    { id: 6, name: "Kurnool" },
  ],
  "Arunachal Pradesh": [
    { id: 7, name: "Itanagar" },
    { id: 8, name: "Naharlagun" },
    { id: 9, name: "Pasighat" },
  ],
  "Assam": [
    { id: 10, name: "Guwahati" },
    { id: 11, name: "Silchar" },
    { id: 12, name: "Dibrugarh" },
    { id: 13, name: "Jorhat" },
  ],
  "Bihar": [
    { id: 14, name: "Patna" },
    { id: 15, name: "Gaya" },
    { id: 16, name: "Muzaffarpur" },
    { id: 17, name: "Bhagalpur" },
    { id: 18, name: "Purnia" },
  ],
  "Chhattisgarh": [
    { id: 19, name: "Raipur" },
    { id: 20, name: "Bhilai" },
    { id: 21, name: "Bilaspur" },
    { id: 22, name: "Durg" },
  ],
  "Goa": [
    { id: 23, name: "Panaji" },
    { id: 24, name: "Margao" },
    { id: 25, name: "Vasco da Gama" },
  ],
  "Gujarat": [
    { id: 26, name: "Ahmedabad" },
    { id: 27, name: "Surat" },
    { id: 28, name: "Vadodara" },
    { id: 29, name: "Rajkot" },
    { id: 30, name: "Bhavnagar" },
    { id: 31, name: "Jamnagar" },
    { id: 32, name: "Gandhinagar" },
  ],
  "Haryana": [
    { id: 33, name: "Gurgaon" },
    { id: 34, name: "Faridabad" },
    { id: 35, name: "Panipat" },
    { id: 36, name: "Ambala" },
    { id: 37, name: "Hisar" },
  ],
  "Himachal Pradesh": [
    { id: 38, name: "Shimla" },
    { id: 39, name: "Manali" },
    { id: 40, name: "Dharamshala" },
    { id: 41, name: "Solan" },
  ],
  "Jharkhand": [
    { id: 42, name: "Ranchi" },
    { id: 43, name: "Jamshedpur" },
    { id: 44, name: "Dhanbad" },
    { id: 45, name: "Bokaro" },
    { id: 46, name: "Hazaribagh" },
  ],
  "Karnataka": [
    { id: 47, name: "Bengaluru" },
    { id: 48, name: "Mysore" },
    { id: 49, name: "Hubli-Dharwad" },
    { id: 50, name: "Mangalore" },
    { id: 51, name: "Belgaum" },
    { id: 52, name: "Gulbarga" },
  ],
  "Kerala": [
    { id: 53, name: "Kochi" },
    { id: 54, name: "Thiruvananthapuram" },
    { id: 55, name: "Kozhikode" },
    { id: 56, name: "Thrissur" },
    { id: 57, name: "Kollam" },
  ],
  "Madhya Pradesh": [
    { id: 58, name: "Indore" },
    { id: 59, name: "Bhopal" },
    { id: 60, name: "Jabalpur" },
    { id: 61, name: "Gwalior" },
    { id: 62, name: "Ujjain" },
    { id: 63, name: "Sagar" },
  ],
  "Maharashtra": [
    { id: 64, name: "Mumbai" },
    { id: 65, name: "Pune" },
    { id: 66, name: "Nagpur" },
    { id: 67, name: "Nashik" },
    { id: 68, name: "Aurangabad" },
    { id: 69, name: "Thane" },
    { id: 70, name: "Navi Mumbai" },
    { id: 71, name: "Pimpri-Chinchwad" },
  ],
  "Manipur": [
    { id: 72, name: "Imphal" },
  ],
  "Meghalaya": [
    { id: 73, name: "Shillong" },
    { id: 74, name: "Tura" },
  ],
  "Mizoram": [
    { id: 75, name: "Aizawl" },
    { id: 76, name: "Lunglei" },
  ],
  "Nagaland": [
    { id: 77, name: "Kohima" },
    { id: 78, name: "Dimapur" },
  ],
  "Odisha": [
    { id: 79, name: "Bhubaneswar" },
    { id: 80, name: "Cuttack" },
    { id: 81, name: "Rourkela" },
    { id: 82, name: "Sambalpur" },
    { id: 83, name: "Puri" },
  ],
  "Punjab": [
    { id: 84, name: "Ludhiana" },
    { id: 85, name: "Amritsar" },
    { id: 86, name: "Jalandhar" },
    { id: 87, name: "Patiala" },
    { id: 88, name: "Bathinda" },
  ],
  "Rajasthan": [
    { id: 89, name: "Jaipur" },
    { id: 90, name: "Jodhpur" },
    { id: 91, name: "Udaipur" },
    { id: 92, name: "Kota" },
    { id: 93, name: "Bikaner" },
    { id: 94, name: "Ajmer" },
  ],
  "Sikkim": [
    { id: 95, name: "Gangtok" },
  ],
  "Tamil Nadu": [
    { id: 96, name: "Chennai" },
    { id: 97, name: "Coimbatore" },
    { id: 98, name: "Madurai" },
    { id: 99, name: "Tiruchirappalli" },
    { id: 100, name: "Salem" },
    { id: 101, name: "Tiruppur" },
    { id: 102, name: "Erode" },
    { id: 103, name: "Vellore" },
  ],
  "Telangana": [
    { id: 104, name: "Hyderabad" },
    { id: 105, name: "Warangal" },
    { id: 106, name: "Nizamabad" },
    { id: 107, name: "Karimnagar" },
    { id: 108, name: "Khammam" },
  ],
  "Tripura": [
    { id: 109, name: "Agartala" },
    { id: 110, name: "Udaipur" },
  ],
  "Uttar Pradesh": [
    { id: 111, name: "Lucknow" },
    { id: 112, name: "Kanpur" },
    { id: 113, name: "Agra" },
    { id: 114, name: "Varanasi" },
    { id: 115, name: "Meerut" },
    { id: 116, name: "Allahabad" },
    { id: 117, name: "Ghaziabad" },
    { id: 118, name: "Aligarh" },
    { id: 119, name: "Gorakhpur" },
    { id: 120, name: "Saharanpur" },
    { id: 121, name: "Noida" },
  ],
  "Uttarakhand": [
    { id: 122, name: "Dehradun" },
    { id: 123, name: "Haridwar" },
    { id: 124, name: "Haldwani" },
    { id: 125, name: "Rishikesh" },
  ],
  "West Bengal": [
    { id: 126, name: "Kolkata" },
    { id: 127, name: "Howrah" },
    { id: 128, name: "Asansol" },
    { id: 129, name: "Durgapur" },
    { id: 130, name: "Siliguri" },
    { id: 131, name: "Malda" },
  ],
  "Andaman and Nicobar Islands": [
    { id: 132, name: "Port Blair" },
  ],
  "Chandigarh": [
    { id: 133, name: "Chandigarh" },
  ],
  "Dadra and Nagar Haveli and Daman and Diu": [
    { id: 134, name: "Silvassa" },
    { id: 135, name: "Daman" },
    { id: 136, name: "Diu" },
  ],
  "Delhi": [
    { id: 137, name: "Delhi" },
    { id: 138, name: "New Delhi" },
  ],
  "Jammu and Kashmir": [
    { id: 139, name: "Srinagar" },
    { id: 140, name: "Jammu" },
    { id: 141, name: "Anantnag" },
    { id: 142, name: "Baramulla" },
  ],
  "Ladakh": [
    { id: 143, name: "Leh" },
    { id: 144, name: "Kargil" },
  ],
  "Lakshadweep": [
    { id: 145, name: "Kavaratti" },
  ],
  "Puducherry": [
    { id: 146, name: "Puducherry" },
    { id: 147, name: "Karaikal" },
  ],
};

export function getCitiesByState(stateName: string | undefined | null): { id: number; name: string }[] {
  if (!stateName) return [];
  return STATE_CITIES[stateName] ?? [];
}

export function getStateIdByName(stateName: string): number | undefined {
  return INDIAN_STATES.find(s => s.name === stateName)?.id;
}

export function getCityIdByName(stateName: string, cityName: string): number | undefined {
  const cities = STATE_CITIES[stateName];
  return cities?.find(c => c.name === cityName)?.id;
}