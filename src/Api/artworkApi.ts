import type { ArtworkApiResponse } from "../types/artwork";

export const fetchArtworks = async (
  page: number,
  limit: number
): Promise<ArtworkApiResponse> => {
  try {
    const url = `https://api.artic.edu/api/v1/artworks?page=${page}&limit=${limit}`;
    console.log("Fetching from:", url);
    
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`API Error: ${res.status} ${res.statusText}`);
    }
    
    const json = await res.json();
    
    // Validate response structure
    if (!json.data || !Array.isArray(json.data)) {
      throw new Error("Invalid API response format");
    }
    
    if (!json.pagination) {
      throw new Error("Missing pagination data in response");
    }
    
    console.log("API Response - Data count:", json.data.length, "Total records:", json.pagination.total);
    
    // Return the data with proper mapping
    return {
      data: json.data.map((item: { id: number; title?: string; place_of_origin?: string; artist_display?: string; inscriptions?: string; date_start?: number; date_end?: number }) => ({
        id: item.id,
        title: item.title || "Untitled",
        place_of_origin: item.place_of_origin || "Unknown",
        artist_display: item.artist_display || "Unknown Artist",
        inscriptions: item.inscriptions || "",
        date_start: item.date_start || 0,
        date_end: item.date_end || 0,
      })),
      pagination: {
        total: json.pagination.total || 0,
        page: json.pagination.current_page || page,
      },
    };
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error("Error fetching artworks:", err);
    throw new Error(err.message || "Failed to fetch artworks. Please try again.");
  }
};