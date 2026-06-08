import pandas as pd
import time
import folium
from folium.plugins import HeatMap
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError


# =========================
# SETTINGS
# =========================

INPUT_FILE = "locations.csv"
OUTPUT_FILE = "twitter_heatmap.html"

LOCATION_COLUMN = "location"

# If most of your data is from one country, write it here.
# This improves geocoding accuracy.
# Examples: "Israel", "United States", "United Kingdom"
COUNTRY_HINTS = ["United Kingdom", "England", "Scotland", "Wales", "UK", "Britain", "Great Britain"]


# =========================
# LOAD DATA
# =========================

df = pd.read_csv(INPUT_FILE)

if LOCATION_COLUMN not in df.columns:
    raise ValueError(f"CSV must contain a column named '{LOCATION_COLUMN}'")

df[LOCATION_COLUMN] = df[LOCATION_COLUMN].astype(str).str.strip()

# Remove empty or invalid values
df = df[df[LOCATION_COLUMN] != ""]
df = df[df[LOCATION_COLUMN].str.lower() != "nan"]


# =========================
# CLEAN BAD LOCATIONS
# =========================

bad_locations = {
    "world",
    "the world",
    "global",
    "everywhere",
    "internet",
    "online",
    "earth",
    "mars",
    "home",
    "somewhere",
    "nowhere",
    "unknown",
    "n/a",
    "na",
    "-",
    "No Location",
    "No location",
    "#N/A",
    "no location",
}

df = df[~df[LOCATION_COLUMN].str.lower().isin(bad_locations)]


# =========================
# COUNT LOCATIONS
# =========================

place_counts = (
    df.groupby(LOCATION_COLUMN)
    .size()
    .reset_index(name="count")
    .sort_values(by="count", ascending=False)
)

print("Unique locations to geocode:", len(place_counts))


# =========================
# GEOCODING
# =========================

geolocator = Nominatim(user_agent="twitter_heatmap_project")


def geocode_place(place_name, country_hints=None):
    """
    Converts a place name into latitude and longitude.
    Returns: latitude, longitude
    """

    try:
        query = place_name

        if country_hints:
            query = f"{place_name}, {', '.join(country_hints)}"

        location = geolocator.geocode(query, timeout=10)

        if location:
            return location.latitude, location.longitude

        # Try again without country hint
        if country_hints:
            location = geolocator.geocode(place_name, timeout=10)

            if location:
                return location.latitude, location.longitude

        return None, None

    except (GeocoderTimedOut, GeocoderServiceError):
        return None, None

    except Exception:
        return None, None


latitudes = []
longitudes = []

for index, row in place_counts.iterrows():
    place = row[LOCATION_COLUMN]

    print(f"Geocoding: {place}")

    lat, lon = geocode_place(place, COUNTRY_HINTS)

    latitudes.append(lat)
    longitudes.append(lon)

    # Required for respectful use of the free geocoding service
    time.sleep(1)

place_counts["latitude"] = latitudes
place_counts["longitude"] = longitudes


# =========================
# REMOVE FAILED GEOCODING
# =========================

valid_places = place_counts.dropna(subset=["latitude", "longitude"]).copy()

if valid_places.empty:
    raise ValueError("No valid locations were geocoded. Check your place names or country hint.")

print("Successfully geocoded:", len(valid_places))


# =========================
# CREATE HEATMAP
# =========================

map_center = [
    valid_places["latitude"].mean(),
    valid_places["longitude"].mean()
]

m = folium.Map(
    location=map_center,
    zoom_start=7,
    tiles="OpenStreetMap"
)

heat_data = valid_places[["latitude", "longitude", "count"]].values.tolist()

HeatMap(
    heat_data,
    radius=25,
    blur=20,
    max_zoom=10
).add_to(m)


# =========================
# ADD MARKERS FOR CHECKING
# =========================

for _, row in valid_places.iterrows():
    folium.CircleMarker(
        location=[row["latitude"], row["longitude"]],
        radius=4,
        popup=f"{row[LOCATION_COLUMN]}: {row['count']} tweets",
        fill=True
    ).add_to(m)


# =========================
# SAVE RESULTS
# =========================

m.save(OUTPUT_FILE)

valid_places.to_csv("geocoded_twitter_locations.csv", index=False)

print("Done.")
print(f"Heatmap saved as: {OUTPUT_FILE}")
print("Geocoded data saved as: geocoded_twitter_locations.csv")