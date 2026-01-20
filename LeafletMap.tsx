
import React, { useEffect, useRef } from 'react';
import { Vehicle } from '../types';

// Use the global L defined in index.html to avoid ESM conflicts
declare var L: any;

interface LeafletMapProps {
  vehicles: Vehicle[];
  onVehicleClick: (id: string) => void;
  focusedVehicleId?: string;
}

const LeafletMap: React.FC<LeafletMapProps> = ({ vehicles, onVehicleClick, focusedVehicleId }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [key: string]: any }>({});
  const polyLinesRef = useRef<{ [key: string]: any }>({});

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Initialize Map using global L
    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      preferCanvas: true
    }).setView([22.0, 80.0], 5);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    vehicles.forEach(v => {
      // Custom Marker - Reduced font size and padding
      const icon = L.divIcon({
        className: '',
        html: `
          <div class="flex items-center justify-center">
            <div class="px-1.5 py-0.5 rounded bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 font-black text-[9px] shadow-lg border border-white/10 whitespace-nowrap">
              ${v.plate}
            </div>
            <div class="w-1.5 h-1.5 rounded-full bg-white absolute -bottom-0.5 left-1/2 -translate-x-1/2 border border-indigo-500 shadow-xl"></div>
          </div>
        `,
        iconSize: [36, 18],
        iconAnchor: [18, 18]
      });

      if (!markersRef.current[v.id]) {
        const marker = L.marker(v.coords, { icon })
          .addTo(mapInstanceRef.current!)
          .on('click', () => onVehicleClick(v.id));
        
        markersRef.current[v.id] = marker;

        const polyLine = L.polyline(v.history.map(h => h.coords), {
          color: '#6366f1',
          weight: 1.5,
          opacity: 0.3,
          dashArray: '4, 4'
        }).addTo(mapInstanceRef.current!);
        polyLinesRef.current[v.id] = polyLine;
      } else {
        markersRef.current[v.id].setLatLng(v.coords);
        markersRef.current[v.id].setIcon(icon);
        polyLinesRef.current[v.id].setLatLngs(v.history.map(h => h.coords));
      }
    });

    // Cleanup markers for removed vehicles
    Object.keys(markersRef.current).forEach(id => {
      if (!vehicles.find(v => v.id === id)) {
        markersRef.current[id].remove();
        polyLinesRef.current[id].remove();
        delete markersRef.current[id];
        delete polyLinesRef.current[id];
      }
    });
  }, [vehicles, onVehicleClick]);

  useEffect(() => {
    if (focusedVehicleId && markersRef.current[focusedVehicleId] && mapInstanceRef.current) {
      const v = vehicles.find(x => x.id === focusedVehicleId);
      if (v) {
        mapInstanceRef.current.setView(v.coords, 14, { animate: true });
      }
    }
  }, [focusedVehicleId, vehicles]);

  return <div ref={mapContainerRef} className="w-full h-full rounded-2xl overflow-hidden shadow-2xl" />;
};

export default LeafletMap;
