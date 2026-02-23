import { PrimeReactProvider } from "primereact/api";
import MyArtwork from "./components/MyArtTable";
import "primereact/resources/themes/saga-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "primeflex/primeflex.css";
import "./App.css";

function AppContent() {
  return (
    <div style={{ padding: "2rem" }}>
      <h1>Art Institute of Chicago - Artworks</h1>
      <MyArtwork />
    </div>
  );
}

function App() {
  return (
    <PrimeReactProvider>
      <AppContent />
    </PrimeReactProvider>
  );
}

export default App;