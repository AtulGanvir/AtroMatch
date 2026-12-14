"""Offline place search. Indian cities plus diaspora metros."""

from __future__ import annotations

# name, region, country, latitude, longitude, timezone
CITIES: tuple[tuple[str, str, str, float, float, str], ...] = (
    ("Bengaluru", "Karnataka", "India", 12.9716, 77.5946, "Asia/Kolkata"),
    ("Mumbai", "Maharashtra", "India", 19.0760, 72.8777, "Asia/Kolkata"),
    ("Delhi", "Delhi", "India", 28.6139, 77.2090, "Asia/Kolkata"),
    ("New Delhi", "Delhi", "India", 28.6139, 77.2090, "Asia/Kolkata"),
    ("Hyderabad", "Telangana", "India", 17.3850, 78.4867, "Asia/Kolkata"),
    ("Chennai", "Tamil Nadu", "India", 13.0827, 80.2707, "Asia/Kolkata"),
    ("Pune", "Maharashtra", "India", 18.5204, 73.8567, "Asia/Kolkata"),
    ("Kolkata", "West Bengal", "India", 22.5726, 88.3639, "Asia/Kolkata"),
    ("Ahmedabad", "Gujarat", "India", 23.0225, 72.5714, "Asia/Kolkata"),
    ("Jaipur", "Rajasthan", "India", 26.9124, 75.7873, "Asia/Kolkata"),
    ("Lucknow", "Uttar Pradesh", "India", 26.8467, 80.9462, "Asia/Kolkata"),
    ("Kochi", "Kerala", "India", 9.9312, 76.2673, "Asia/Kolkata"),
    ("Chandigarh", "Chandigarh", "India", 30.7333, 76.7794, "Asia/Kolkata"),
    ("Indore", "Madhya Pradesh", "India", 22.7196, 75.8577, "Asia/Kolkata"),
    ("Bhopal", "Madhya Pradesh", "India", 23.2599, 77.4126, "Asia/Kolkata"),
    ("Nagpur", "Maharashtra", "India", 21.1458, 79.0882, "Asia/Kolkata"),
    ("Coimbatore", "Tamil Nadu", "India", 11.0168, 76.9558, "Asia/Kolkata"),
    ("Visakhapatnam", "Andhra Pradesh", "India", 17.6868, 83.2185, "Asia/Kolkata"),
    ("Surat", "Gujarat", "India", 21.1702, 72.8311, "Asia/Kolkata"),
    ("Vadodara", "Gujarat", "India", 22.3072, 73.1812, "Asia/Kolkata"),
    ("Thiruvananthapuram", "Kerala", "India", 8.5241, 76.9366, "Asia/Kolkata"),
    ("Mysuru", "Karnataka", "India", 12.2958, 76.6394, "Asia/Kolkata"),
    ("Mangaluru", "Karnataka", "India", 12.9141, 74.8560, "Asia/Kolkata"),
    ("Panaji", "Goa", "India", 15.4909, 73.8278, "Asia/Kolkata"),
    ("Guwahati", "Assam", "India", 26.1445, 91.7362, "Asia/Kolkata"),
    ("Bhubaneswar", "Odisha", "India", 20.2961, 85.8245, "Asia/Kolkata"),
    ("Patna", "Bihar", "India", 25.5941, 85.1376, "Asia/Kolkata"),
    ("Ranchi", "Jharkhand", "India", 23.3441, 85.3096, "Asia/Kolkata"),
    ("Raipur", "Chhattisgarh", "India", 21.2514, 81.6296, "Asia/Kolkata"),
    ("Noida", "Uttar Pradesh", "India", 28.5355, 77.3910, "Asia/Kolkata"),
    ("Gurugram", "Haryana", "India", 28.4595, 77.0266, "Asia/Kolkata"),
    ("Nashik", "Maharashtra", "India", 19.9975, 73.7898, "Asia/Kolkata"),
    ("Varanasi", "Uttar Pradesh", "India", 25.3176, 82.9739, "Asia/Kolkata"),
    ("Amritsar", "Punjab", "India", 31.6340, 74.8723, "Asia/Kolkata"),
    ("Dehradun", "Uttarakhand", "India", 30.3165, 78.0322, "Asia/Kolkata"),
    ("Udaipur", "Rajasthan", "India", 24.5854, 73.7125, "Asia/Kolkata"),
    ("Jodhpur", "Rajasthan", "India", 26.2389, 73.0243, "Asia/Kolkata"),
    ("Madurai", "Tamil Nadu", "India", 9.9252, 78.1198, "Asia/Kolkata"),
    ("Vijayawada", "Andhra Pradesh", "India", 16.5062, 80.6480, "Asia/Kolkata"),
    ("Kozhikode", "Kerala", "India", 11.2588, 75.7804, "Asia/Kolkata"),
    ("Thane", "Maharashtra", "India", 19.2183, 72.9781, "Asia/Kolkata"),
    ("Agra", "Uttar Pradesh", "India", 27.1767, 78.0081, "Asia/Kolkata"),
    ("Kanpur", "Uttar Pradesh", "India", 26.4499, 80.3319, "Asia/Kolkata"),
    ("Ludhiana", "Punjab", "India", 30.9010, 75.8573, "Asia/Kolkata"),
    ("Srinagar", "Jammu and Kashmir", "India", 34.0837, 74.7973, "Asia/Kolkata"),
    ("Jammu", "Jammu and Kashmir", "India", 32.7266, 74.8570, "Asia/Kolkata"),
    ("Puducherry", "Puducherry", "India", 11.9416, 79.8083, "Asia/Kolkata"),
    ("Hubballi", "Karnataka", "India", 15.3647, 75.1240, "Asia/Kolkata"),
    ("Kolhapur", "Maharashtra", "India", 16.7050, 74.2433, "Asia/Kolkata"),
    ("Rajkot", "Gujarat", "India", 22.3039, 70.8022, "Asia/Kolkata"),
    ("Jamshedpur", "Jharkhand", "India", 22.8046, 86.2029, "Asia/Kolkata"),
    ("Gwalior", "Madhya Pradesh", "India", 26.2183, 78.1828, "Asia/Kolkata"),
    ("Prayagraj", "Uttar Pradesh", "India", 25.4358, 81.8463, "Asia/Kolkata"),
    ("Siliguri", "West Bengal", "India", 26.7271, 88.3953, "Asia/Kolkata"),
    ("New York", "New York", "United States", 40.7128, -74.0060, "America/New_York"),
    ("Jersey City", "New Jersey", "United States", 40.7178, -74.0431, "America/New_York"),
    ("San Francisco", "California", "United States", 37.7749, -122.4194, "America/Los_Angeles"),
    ("Los Angeles", "California", "United States", 34.0522, -118.2437, "America/Los_Angeles"),
    ("Chicago", "Illinois", "United States", 41.8781, -87.6298, "America/Chicago"),
    ("Houston", "Texas", "United States", 29.7604, -95.3698, "America/Chicago"),
    ("Seattle", "Washington", "United States", 47.6062, -122.3321, "America/Los_Angeles"),
    ("Boston", "Massachusetts", "United States", 42.3601, -71.0589, "America/New_York"),
    ("Toronto", "Ontario", "Canada", 43.6532, -79.3832, "America/Toronto"),
    ("Vancouver", "British Columbia", "Canada", 49.2827, -123.1207, "America/Vancouver"),
    ("London", "England", "United Kingdom", 51.5074, -0.1278, "Europe/London"),
    ("Manchester", "England", "United Kingdom", 53.4808, -2.2426, "Europe/London"),
    ("Dubai", "Dubai", "United Arab Emirates", 25.2048, 55.2708, "Asia/Dubai"),
    ("Abu Dhabi", "Abu Dhabi", "United Arab Emirates", 24.4539, 54.3773, "Asia/Dubai"),
    ("Singapore", "Singapore", "Singapore", 1.3521, 103.8198, "Asia/Singapore"),
    ("Sydney", "New South Wales", "Australia", -33.8688, 151.2093, "Australia/Sydney"),
    ("Melbourne", "Victoria", "Australia", -37.8136, 144.9631, "Australia/Melbourne"),
    ("Berlin", "Berlin", "Germany", 52.5200, 13.4050, "Europe/Berlin"),
    ("Paris", "Île-de-France", "France", 48.8566, 2.3522, "Europe/Paris"),
    ("Amsterdam", "North Holland", "Netherlands", 52.3676, 4.9041, "Europe/Amsterdam"),
    ("Doha", "Doha", "Qatar", 25.2854, 51.5310, "Asia/Qatar"),
    ("Kathmandu", "Bagmati", "Nepal", 27.7172, 85.3240, "Asia/Kathmandu"),
    ("Colombo", "Western", "Sri Lanka", 6.9271, 79.8612, "Asia/Colombo"),
    ("Dhaka", "Dhaka", "Bangladesh", 23.8103, 90.4125, "Asia/Dhaka"),
    ("Kuala Lumpur", "Federal Territory", "Malaysia", 3.1390, 101.6869, "Asia/Kuala_Lumpur"),
    ("Hong Kong", "Hong Kong", "China", 22.3193, 114.1694, "Asia/Hong_Kong"),
    ("Tokyo", "Tokyo", "Japan", 35.6762, 139.6503, "Asia/Tokyo"),
)


def search_places(query: str, limit: int = 8) -> list[dict[str, object]]:
    needle = " ".join(query.lower().split())
    if len(needle) < 2:
        return []
    ranked: list[tuple[int, dict[str, object]]] = []
    for name, region, country, lat, lon, zone in CITIES:
        label = f"{name}, {region}"
        hay = f"{name} {region} {country}".lower()
        if needle not in hay and needle not in name.lower():
            continue
        score = 0 if name.lower().startswith(needle) else 1
        if name.lower() == needle:
            score = -1
        ranked.append(
            (
                score,
                {
                    "id": f"{name}|{region}|{country}",
                    "label": label,
                    "city": name,
                    "region": region,
                    "country": country,
                    "latitude": lat,
                    "longitude": lon,
                    "timezone": zone,
                },
            )
        )
    ranked.sort(key=lambda item: (item[0], item[1]["label"]))
    return [item[1] for item in ranked[:limit]]
