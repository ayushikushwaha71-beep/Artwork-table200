import React, { useState } from "react";
import { Dialog } from "primereact/dialog";

interface Props {
  visible: boolean;
  onSelect: (count: number) => void;
  onHide: () => void;
}

const ArtworkSelector: React.FC<Props> = ({ visible, onSelect, onHide }) => {
  const [count, setCount] = useState("");

  const handleSelect = () => {
    const number = parseInt(count);
    if (!number || number <= 0) {
      alert("Enter a valid number");
      return;
    }
    onSelect(number);
    setCount("");
  };

  return (
    <Dialog 
      visible={visible} 
      onHide={onHide} 
      header="Select artworks" 
      modal
      style={{ width: "400px" }}
    >
      <div style={{ padding: "1rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input
          type="number"
          placeholder="Enter number of artworks"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          style={{ padding: "0.5rem", flex: 1 }}
        />
        <button onClick={handleSelect} style={{ padding: "0.5rem 1rem" }}>
          Select
        </button>
      </div>
    </Dialog>
  );
};

export default ArtworkSelector;