"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ServiceCard from "@/components/ServiceCard";
import Loading from "@/components/Loading";
import { publicRequest } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";

function BrowseServices() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "";
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("newest");
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setCategory(searchParams.get("category") || "");
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (sort !== "newest") params.set("sort", sort);

    publicRequest(`/api/services?${params.toString()}`)
      .then((data) => {
        if (mounted) setServices(data.services);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [search, category, sort]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">Browse services</span>
          <h2>Find your next salon treatment</h2>
          <p>Search by name, filter by category and sort by price.</p>
        </div>

        <form
          className="filters"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput.trim());
          }}
        >
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="search">Service name</label>
            <input
              id="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search services..."
            />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="sort">Sort by</label>
            <select id="sort" value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
          <div style={{ gridColumn: "1 / -1", display: "flex", gap: 10, alignItems: "center" }}>
            <button type="submit" className="btn btn-primary btn-small">
              Search
            </button>
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setCategory("");
                setSort("newest");
              }}
            >
              Clear filters
            </button>
          </div>
        </form>

        {loading && <Loading text="Loading services..." />}
        {error && <div className="error-state">Unable to load services: {error}</div>}
        {!loading && !error && services.length === 0 && (
          <div className="empty-state">No active services match your filters.</div>
        )}
        {!loading && !error && services.length > 0 && (
          <>
            <p className="muted" style={{ marginBottom: 18 }}>
              {services.length} service{services.length === 1 ? "" : "s"} found
            </p>
            <div className="service-grid">
              {services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<Loading text="Loading services..." />}>
      <BrowseServices />
    </Suspense>
  );
}
