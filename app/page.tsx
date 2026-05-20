export default function Home() {
  return (
    <main style={{ 
      minHeight: "100vh", 
      display: "flex", 
      flexDirection: "column",
      alignItems: "center", 
      justifyContent: "center",
      padding: "2rem"
    }}>
      <h1 style={{ fontSize: "3rem", fontWeight: "bold", marginBottom: "1rem" }}>
        Lumina
      </h1>
      <p style={{ fontSize: "1.25rem", opacity: 0.8 }}>
        Premium Streaming Platform
      </p>
      <p style={{ marginTop: "1rem", opacity: 0.6 }}>
        Coming soon...
      </p>
    </main>
  );
}