import React, { useEffect, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { fetchArtworks } from "../Api/artworkApi";
import type { Artwork, ArtworkApiResponse } from "../types/artwork";
import ArtworkSelector from "./ArtworkSelector";

// NOTE: This component follows strict constraints:
// - Do NOT fetch multiple pages or prefetch next page data.
// - Do NOT store rows from other pages in memory; only `artworks` holds current page rows.
// - Cross-page selection uses `selectedIds` and `deselectedIds` (ID tracking only).
// - No API calls are executed inside loops.
const MyArtwork: React.FC = () => {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overlayVisible, setOverlayVisible] = useState(false);

  const rowsPerPage = 10;

  const loadData = async (pageNumber: number) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Loading page:", pageNumber);
      // Fetch exactly one page. No prefetching of other pages.
      const res: ArtworkApiResponse = await fetchArtworks(pageNumber, rowsPerPage);
      setArtworks(res.data);
      setTotalRecords(res.pagination.total);
      setPage(res.pagination.page);
      console.log("Page loaded successfully. Items:", res.data.length);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error("Error loading page:", error);
      setError(error.message || "Failed to load artworks. Please try again.");
      setArtworks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(page);
  }, [page]);

  const onPageChange = (e: { first: number; rows: number }) => {
    const newPage = Math.floor(e.first / rowsPerPage) + 1;
    console.log("Page changed to:", newPage);
    setPage(newPage);
  };

  const toggleSelection = (id: number) => {
    const newSelected = new Set(selectedIds);
    const newDeselected = new Set(deselectedIds);

    if (newSelected.has(id)) {
      newSelected.delete(id);
      newDeselected.add(id);
    } else {
      newSelected.add(id);
      newDeselected.delete(id);
    }

    setSelectedIds(newSelected);
    setDeselectedIds(newDeselected);
    console.log("Selection updated. Selected:", newSelected.size, "Deselected:", newDeselected.size);
  };

  // Select/Deselect all rows on current page
  const toggleSelectAll = () => {
    const newSelected = new Set(selectedIds);
    const newDeselected = new Set(deselectedIds);
    // Determine if every row currently displayed is selected.
    // Only consider `artworks` (current page) — do not touch any other page rows.
    const allSelected = artworks.length > 0 && artworks.every((art) => isRowSelected(art.id));

    if (allSelected) {
      // Deselect all on current page (track by id only)
      for (const art of artworks) {
        newSelected.delete(art.id);
        newDeselected.add(art.id);
      }
    } else {
      // Select all on current page (track by id only)
      for (const art of artworks) {
        newSelected.add(art.id);
        newDeselected.delete(art.id);
      }
    }
    
    setSelectedIds(newSelected);
    setDeselectedIds(newDeselected);
    console.log("Select all toggled. Selected:", newSelected.size);
  };

  // Custom selection: only select from current page
  const handleCustomSelect = (count: number) => {
    const newSelected = new Set(selectedIds);
    const newDeselected = new Set(deselectedIds);
    // Only select from current page, not crossing page boundaries
    const itemsToSelect = Math.min(count, artworks.length);
    // Use a simple loop to avoid accidental API calls inside array helpers
    for (let i = 0; i < itemsToSelect; i++) {
      const art = artworks[i];
      if (!art) break;
      newSelected.add(art.id);
      newDeselected.delete(art.id);
    }
    setSelectedIds(newSelected);
    setDeselectedIds(newDeselected);
    setOverlayVisible(false);
    console.log("Custom selection: selected", itemsToSelect, "rows from current page");
  };

  const isRowSelected = (id: number) => selectedIds.has(id) && !deselectedIds.has(id);
  
  const allCurrentRowsSelected = artworks.length > 0 && artworks.every((art) => isRowSelected(art.id));

  return (
    <div style={{ padding: "1rem" }}>
      {error && (
        <div style={{ padding: "1rem", backgroundColor: "#fee", color: "#c00", marginBottom: "1rem", borderRadius: "4px", border: "1px solid #c00" }}>
          ❌ {error}
        </div>
      )}
      
      <div style={{ marginBottom: "1rem", display: "flex", gap: "1rem" }}>
        <button 
          onClick={() => setOverlayVisible(true)}
          style={{ 
            padding: "0.5rem 1rem", 
            backgroundColor: "#007bff", 
            color: "white", 
            border: "none", 
            borderRadius: "4px", 
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          🎯 Custom Select Rows
        </button>
      </div>

      <ArtworkSelector 
        visible={overlayVisible} 
        onHide={() => setOverlayVisible(false)} 
        onSelect={handleCustomSelect} 
      />

      {loading && (
        <div style={{ padding: "1rem", backgroundColor: "#e3f2fd", color: "#1976d2", borderRadius: "4px", marginBottom: "1rem" }}>
          ⏳ Loading artworks...
        </div>
      )}

      {artworks.length > 0 ? (
        <DataTable 
          value={artworks} 
          paginator 
          rows={rowsPerPage} 
          totalRecords={totalRecords} 
          onPage={onPageChange} 
          loading={loading}
          responsiveLayout="scroll"
        >
          <Column 
            header={
              <input 
                type="checkbox" 
                checked={allCurrentRowsSelected} 
                onChange={toggleSelectAll}
                title="Select/Deselect all on current page"
                style={{ cursor: "pointer" }}
              />
            } 
            body={(rowData) => (
              <input 
                type="checkbox" 
                checked={isRowSelected(rowData.id)} 
                onChange={() => toggleSelection(rowData.id)}
                style={{ cursor: "pointer" }}
              />
            )}
            style={{ width: "60px" }}
          />
          <Column field="title" header="Title" />
          <Column field="place_of_origin" header="Origin" />
          <Column field="artist_display" header="Artist" />
          <Column field="inscriptions" header="Inscriptions" />
          <Column field="date_start" header="Start Year" style={{ width: "100px" }} />
          <Column field="date_end" header="End Year" style={{ width: "100px" }} />
        </DataTable>
      ) : (
        !loading && (
          <div style={{ padding: "2rem", textAlign: "center", color: "#666", fontSize: "1.1rem" }}>
            📭 No artworks found
          </div>
        )
      )}
    </div>
  );
};

export default MyArtwork;