/**
 * Google Maps Service for FanPulse
 * Handles stadium search and nearby venues
 */

import { Loader } from '@googlemaps/js-api-loader';
import { NEARBY_VENUES_RADIUS } from '../utils/constants';
import { filterOpenVenues } from '../utils/sportsUtils';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY;

let loader: Loader | null = null;
let google: any = null;

/**
 * Initialize Google Maps
 */
export async function initializeGoogleMaps(): Promise<void> {
  if (!API_KEY) {
    console.warn('Google Maps API key not configured');
    return;
  }

  if (google) return; // Already initialized

  try {
    loader = new Loader({
      apiKey: API_KEY,
      version: 'weekly',
      libraries: ['places', 'geometry'],
    });

    await (loader as any).load();
    google = (window as any).google;
    console.log('Google Maps initialized successfully');
  } catch (error) {
    console.error('Error initializing Google Maps:', error);
  }
}

export interface Stadium {
  id: string;
  name: string;
  address: string;
  location: {
    lat: number;
    lng: number;
  };
  capacity?: string;
  team?: string;
  rating?: number;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  location: {
    lat: number;
    lng: number;
  };
  rating: number;
  isOpen: boolean;
  type: string;
  distance?: number;
}

/**
 * Search for stadiums in a city
 */
export async function searchStadiums(city: string): Promise<Stadium[]> {
  if (!google) {
    await initializeGoogleMaps();
    if (!google) return [];
  }

  try {
    const service = new google.maps.places.PlacesService(
      document.createElement('div')
    );

    return new Promise((resolve) => {
      const request = {
        query: `${city} stadium`,
        type: 'stadium',
      };

      service.textSearch(request, (results: any[], status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          const stadiums: Stadium[] = results.slice(0, 10).map((place) => ({
            id: place.place_id,
            name: place.name,
            address: place.formatted_address || '',
            location: {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            },
            rating: place.rating,
          }));
          resolve(stadiums);
        } else {
          resolve([]);
        }
      });
    });
  } catch (error) {
    console.error('Error searching stadiums:', error);
    return [];
  }
}

/**
 * Search for nearby fan zones (bars and restaurants)
 */
export async function searchNearbyVenues(
  lat: number,
  lng: number
): Promise<Venue[]> {
  if (!google) {
    await initializeGoogleMaps();
    if (!google) return [];
  }

  try {
    const service = new google.maps.places.PlacesService(
      document.createElement('div')
    );

    return new Promise((resolve) => {
      const request = {
        location: new google.maps.LatLng(lat, lng),
        radius: NEARBY_VENUES_RADIUS,
        type: ['bar', 'restaurant'],
        openNow: true,
      };

      service.nearbySearch(request, (results: any[], status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          const venues: Venue[] = results.map((place) => ({
            id: place.place_id,
            name: place.name,
            address: place.vicinity || '',
            location: {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            },
            rating: place.rating || 0,
            isOpen: place.opening_hours?.open_now || false,
            type: place.types?.[0] || 'venue',
          }));

          // Filter for open venues with good ratings
          const filtered = filterOpenVenues(
            venues.map(v => ({
              name: v.name,
              isOpen: v.isOpen,
              rating: v.rating,
            }))
          );

          const filteredIds = new Set(filtered.map(f => f.name));
          resolve(venues.filter(v => filteredIds.has(v.name)));
        } else {
          resolve([]);
        }
      });
    });
  } catch (error) {
    console.error('Error searching nearby venues:', error);
    return [];
  }
}

/**
 * Get user's current location
 */
export async function getCurrentLocation(): Promise<{
  lat: number;
  lng: number;
} | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.warn('Geolocation not supported');
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error('Error getting location:', error);
        resolve(null);
      }
    );
  });
}

/**
 * Calculate distance between two points (in meters)
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  if (!google) return 0;

  const point1 = new google.maps.LatLng(lat1, lng1);
  const point2 = new google.maps.LatLng(lat2, lng2);

  return google.maps.geometry.spherical.computeDistanceBetween(point1, point2);
}

/**
 * Check if Google Maps is configured
 */
export function isGoogleMapsConfigured(): boolean {
  return !!API_KEY;
}

// Made with Bob
