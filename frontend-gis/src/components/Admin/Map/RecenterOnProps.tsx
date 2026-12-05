// import useEffect dari react
import { useEffect } from 'react';

// import useMap dari react-leaflet
import { useMap } from 'react-leaflet';

// interface RecenterOnProps (tipe props untuk center & zoom)
interface RecenterOnProps {
    center: [number, number];
    zoom: number;
}

export function RecenterOnProps({ center, zoom }: RecenterOnProps) {
    const map = useMap();

    useEffect(() => {
        // setView tanpa animasi agar responsif dan tidak mengganggu interaksi
        map.setView(center, zoom, { animate: false });
        // dependensi pakai koordinat per indeks agar re-render hanya saat nilai berubah
    }, [center[0], center[1], zoom, map]);

    return null;
}

