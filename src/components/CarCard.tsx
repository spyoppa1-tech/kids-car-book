import { Link } from 'react-router-dom';
import type { Car } from '../lib/types';
import { CarSilhouette } from './CarSilhouette';
import { SeatPills } from './SeatBadge';
import './CarCard.css';

/** Phone keeps only picture, Korean name and seats (PROMPT 9.4). */
export function CarCard({ car, parent }: { car: Car; parent: boolean }) {
  return (
    <Link to={`/car/${car.id}`} className="car-card card">
      <div className="car-card-art">
        <CarSilhouette type={car.variant.bodyType} width="100%" />
      </div>
      <div className="car-card-name">
        {car.brand.nameKo} {car.nameKo}
        <small>{car.brand.nameEn} {car.nameEn}</small>
      </div>
      <SeatPills variant={car.variant} />
      {parent && (
        <div className="car-card-parent small muted">
          {car.variant.label} · {car.generation.from}년~
          {!car.kidReady && <span className="tag-check">{car.variant.confidence}</span>}
        </div>
      )}
    </Link>
  );
}
