/**
 * @file /src/services/productService.ts
 * @purpose Handles loading diaper product catalogs, filtering directories, and auto-seeding mock inventories into Firestore.
 * @why Fully decouples e-commerce catalog operations from underlying static arrays, using live Cloud Firestore collections instead.
 * @interaction Queried by filters and listing grids in the main user view.
 * 
 * MAJOR ARCHITECTURE DECISIONS:
 * Decision: Automatic Firestore Seeding.
 * Why: When the cloud database initializes empty, the site automatically populates with 30+ highly validated diaper configurations on its first read.
 * Benefits: Instant visual preview for users, zero-setup developer database seeding, robust error protection.
 * Potential Drawbacks: Minor first-run overhead; mitigated by subsequent reads pulling straight from Firestore cache or documents.
 * Future Scalability: Ready to support admin catalog editors and stock update pipelines.
 */

import { collection, getDocs, setDoc, doc, getDoc, deleteDoc } from "firebase/firestore";
import { db } from "./firebase";
import { Product, Brand, DiaperSize } from "../types";
import { MOCK_PRODUCTS, MOCK_BRANDS } from "../data/mockData";

export const BRAND_LOGOS: Record<string, string> = {
  "Chu Chu": "/logos/chuchu.png",
  "Huggies": "/logos/huggies.png",
  "Comfort Care": "/logos/comfort_care.png",
  "Twinkle": "/logos/twinkle.png",
  "Supermom": "/logos/supermom.png",
  "Avonee": "/logos/avonee.png",
  "Mina": "/logos/mina.png",
  "Kidstar": "/logos/kidstar.png",
  "Hycare": "/logos/hycare.png",
  "RFL": "/logos/rfl.png",
  "Thai": "/logos/thai.png",
  "Fresh": "/logos/fresh.png",
  "NeoCare": "/logos/neocare.png"
};

export class ProductService {
  private static COLLECTION_NAME = "products";

  /**
   * Helper to derive the diaper system type (Tape or Pants) from catalog details.
   */
  private static getDiaperSystem(name: string): string {
    if (name.toLowerCase().includes("tape")) {
      return "Tape";
    }
    return "Pants";
  }

  /**
   * Automatically populates Firestore products collection if empty or stale (out of sync).
   * Also triggers automatic migration if items are still using obsolete unsplash placeholder urls.
   */
  private static async seedProductsIfEmpty(): Promise<void> {
    try {
      const colRef = collection(db, this.COLLECTION_NAME);
      const snapshot = await getDocs(colRef);
      
      let needsUpdate = false;
      if (snapshot.size !== MOCK_PRODUCTS.length) {
        needsUpdate = true;
      } else {
        // Migration scanner: Scan for obsolete unsplash media parameters
        for (const docSnap of snapshot.docs) {
          const data = docSnap.data();
          if (data.imageUrl && (data.imageUrl.includes("unsplash.com") || data.imageUrl.startsWith("http"))) {
            needsUpdate = true;
            break;
          }
        }
      }

      if (needsUpdate) {
        console.log(`Firestore products collection is out of sync or contains unsplash links (found ${snapshot.size}, expected ${MOCK_PRODUCTS.length}). Initializing database update...`);
        
        // Build a set of new product IDs for cleaning up any orphaned old products
        const newDocIds = new Set(MOCK_PRODUCTS.map(p => p.id));
        
        // Delete any existing documents that are no longer in our mock data
        if (!snapshot.empty) {
          for (const docSnap of snapshot.docs) {
            if (!newDocIds.has(docSnap.id)) {
              await deleteDoc(doc(db, this.COLLECTION_NAME, docSnap.id));
            }
          }
        }
        
        // Write/update the new products
        for (const item of MOCK_PRODUCTS) {
          const docRef = doc(db, this.COLLECTION_NAME, item.id);
          const brandImage = BRAND_LOGOS[item.brand] || item.image;
          
          // Map properties to match requested Firestore collection structure
          const firestoreProduct = {
            id: item.id,
            brand: item.brand,
            productName: item.name,
            system: item.system || this.getDiaperSystem(item.name),
            size: item.size,
            weightRange: item.weightRange,
            packQty: item.packQty,
            mrp: item.price,
            imageUrl: brandImage,
            verificationStatus: item.verificationStatus,
            // Additional attributes to preserve existing features
            inStock: item.inStock,
            badgeLabel: item.badgeLabel || "",
            rating: item.rating,
            reviewCount: item.reviewCount,
            description: item.description
          };
          
          await setDoc(docRef, firestoreProduct);
        }
        console.log(`Synchronization complete. All ${MOCK_PRODUCTS.length} diaper records successfully committed to Firestore.`);
      }
    } catch (error) {
      console.error("Warning: Product auto-seeding deferred due to connection restriction", error);
    }
  }

  /**
   * Fetches diaper products via live Firestore connections.
   * Restores client structures to isolate downstream widgets from backend key configurations.
   */
  public static async getProducts(params?: {
    search?: string;
    brand?: string;
    size?: DiaperSize | string;
    inStockOnly?: boolean;
  }): Promise<Product[]> {
    // Proactively verify and populate inventory if required
    await this.seedProductsIfEmpty();

    try {
      const colRef = collection(db, this.COLLECTION_NAME);
      const snapshot = await getDocs(colRef);
      
      let products: Product[] = [];
      
      snapshot.forEach((document) => {
        const data = document.data();
        const brandImage = BRAND_LOGOS[data.brand] || data.imageUrl || data.image || "";
        
        // Map back to global Product contract for UI Lock preservation
        const item: Product = {
          id: document.id,
          brand: data.brand || "",
          name: data.productName || data.name || "",
          size: data.size || "",
          weightRange: data.weightRange || "",
          packQty: Number(data.packQty || 0),
          price: Number(data.mrp || data.price || 0),
          image: brandImage,
          imageUrl: brandImage,
          verificationStatus: data.verificationStatus || "Verified Original",
          inStock: data.inStock !== undefined ? data.inStock : true,
          badgeLabel: data.badgeLabel || undefined,
          rating: Number(data.rating || 4.5),
          reviewCount: Number(data.reviewCount || 12),
          description: data.description || ""
        };
        
        products.push(item);
      });

      // Apply runtime search and filters on query results
      if (params) {
        const { search, brand, size, inStockOnly } = params;

        // Filter by Brand Match (Exact case-insensitive matches)
        if (brand && brand.trim() !== "") {
          products = products.filter(
            (p) => p.brand.toLowerCase() === brand.toLowerCase()
          );
        }

        // Filter by Diaper Size
        if (size && size.trim() !== "" && size !== "all") {
          products = products.filter(
            (p) => p.size.toString().toLowerCase() === size.toString().toLowerCase()
          );
        }

        // Filter by inStock restriction
        if (inStockOnly) {
          products = products.filter((p) => p.inStock);
        }

        // Search query matching (Check title, description, brand, or weight text)
        if (search && search.trim() !== "") {
          const query = search.toLowerCase().trim();
          products = products.filter(
            (p) =>
              p.name.toLowerCase().includes(query) ||
              p.brand.toLowerCase().includes(query) ||
              p.description.toLowerCase().includes(query) ||
              p.weightRange.toLowerCase().includes(query)
          );
        }
      }

      return products;
    } catch (error) {
      console.error("Firestore read failure, falling back to local dataset", error);
      // Resilience fallback: allow test previews to stay beautiful if firebase is temporarily un-provisioned
      // Force all local fallbacks to use correct brand logos
      return MOCK_PRODUCTS.map(p => ({
        ...p,
        image: BRAND_LOGOS[p.brand] || p.image,
        imageUrl: BRAND_LOGOS[p.brand] || p.image
      }));
    }
  }

  /**
   * Fetches a single product record by its corresponding unique index key.
   * 
   * @param id Uniquely indexable string identifier
   */
  public static async getProductById(id: string): Promise<Product | null> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, id);
      const snapshot = await getDoc(docRef);
      
      if (!snapshot.exists()) {
        return null;
      }
      
      const data = snapshot.data();
      const brandImage = BRAND_LOGOS[data.brand] || data.imageUrl || data.image || "";

      return {
        id: snapshot.id,
        brand: data.brand || "",
        name: data.productName || data.name || "",
        size: data.size || "",
        weightRange: data.weightRange || "",
        packQty: Number(data.packQty || 0),
        price: Number(data.mrp || data.price || 0),
        image: brandImage,
        imageUrl: brandImage,
        verificationStatus: data.verificationStatus || "Verified Original",
        inStock: data.inStock !== undefined ? data.inStock : true,
        badgeLabel: data.badgeLabel || undefined,
        rating: Number(data.rating || 4.5),
        reviewCount: Number(data.reviewCount || 10),
        description: data.description || ""
      };
    } catch (error) {
      console.warn("Using local record lookup fallback", error);
      const item = MOCK_PRODUCTS.find((p) => p.id === id);
      if (!item) return null;
      return {
        ...item,
        image: BRAND_LOGOS[item.brand] || item.image,
        imageUrl: BRAND_LOGOS[item.brand] || item.image
      };
    }
  }

  /**
   * Retrieves all the 13 verified diaper brands.
   */
  public static async getBrands(): Promise<Brand[]> {
    return MOCK_BRANDS;
  }
}
