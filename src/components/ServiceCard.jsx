import Link from "next/link";
import { formatPrice } from "@/lib/format";

export default function ServiceCard({ service }) {
  return (
    <article className="service-card">
      <img src={service.image} alt={service.serviceName} className="service-image" />
      <div className="service-body">
        <span className="tag">{service.category}</span>
        <h3 className="service-title">{service.serviceName}</h3>
        <p className="muted">{service.description}</p>
        <div className="meta-row">
          <strong>{formatPrice(service.price)}</strong>
          <span className="muted">{service.duration} min</span>
        </div>
        <Link href={`/services/${service._id || service.id}`} className="btn btn-outline btn-small">
          View Details
        </Link>
      </div>
    </article>
  );
}
