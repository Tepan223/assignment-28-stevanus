"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f6fa",
        fontFamily: "sans-serif",
      }}
    >
      <h1 style={{ marginBottom: 40 }}>Student Management App</h1>

      <Link
        href="/students"
        style={{
          background: "#1677ff",
          color: "white",
          padding: "12px 24px",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "500",
          fontSize: "16px",
          transition: "0.2s",
        }}
        onMouseEnter={(e) => (e.target.style.background = "#4096ff")}
        onMouseLeave={(e) => (e.target.style.background = "#1677ff")}
      >
        Go to Students
      </Link>
    </div>
  );
}
