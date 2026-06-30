import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPharmacyDetails, addPharmacyReview, createReservation, getDoctors } from "../services/api";
import {
  ShieldCheck, Phone, MapPin, Clock, Star, Navigation,
  CornerUpLeft, AlertCircle, CalendarRange, Heart, FileText, Upload, Sparkles
} from "lucide-react";
import MediMapContainer, { getDirectionsUrl } from "../components/maps/MediMapContainer";

export default function PharmacyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [pharmacy, setPharmacy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Geolocation
  const [userLocation, setUserLocation] = useState(null);

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitError, setReviewSubmitError] = useState("");
  const [reviewSubmitSuccess, setReviewSubmitSuccess] = useState(false);

  // Reservation state
  const [reserveItem, setReserveItem] = useState(null);
  const [reserveQty, setReserveQty] = useState(1);
  const [reserveError, setReserveError] = useState("");
  const [reserveSuccess, setReserveSuccess] = useState("");

  // Prescription Workflow states
  const [doctors, setDoctors] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState("");
  const [prescriptionFile, setPrescriptionFile] = useState(null);
  const [prescriptionUploading, setPrescriptionUploading] = useState(false);
  const [prescriptionExtracted, setPrescriptionExtracted] = useState("");
  const [prescriptionVerified, setPrescriptionVerified] = useState(false);

  const loadDetails = async () => {
    setLoading(true);
    try {
      const data = await getPharmacyDetails(id);
      setPharmacy(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load pharmacy details. Ensure the backend is active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();

    // Fetch doctors from directory
    getDoctors().then(setDoctors).catch(err => console.error("Error loading doctors", err));

    // Check browser geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (err) => console.log("Geolocation permission denied", err),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSubmitError("");
    setReviewSubmitSuccess(false);

    const token = sessionStorage.getItem("medifind_token");
    if (!token) {
      setReviewSubmitError("You must be logged in to submit a review.");
      return;
    }

    try {
      await addPharmacyReview(id, rating, comment);
      setReviewSubmitSuccess(true);
      setComment("");
      setRating(5);
      loadDetails();
    } catch (err) {
      setReviewSubmitError(err.response?.data?.error || "Failed to submit review.");
    }
  };

  const isPrescriptionRequired = (item) => {
    if (!item) return false;
    const brand = (item.brandName || '').toLowerCase();
    const generic = (item.genericName || '').toLowerCase();
    // Novamox, Amoxicillin, or generic/antibiotics require prescription in this workflow
    return brand.includes("novamox") || generic.includes("amoxicillin") || brand.includes("antibiotic");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPrescriptionFile(file);
    setPrescriptionUploading(true);
    setPrescriptionVerified(false);

    // Simulate OCR prescription verification delay
    setTimeout(() => {
      setPrescriptionUploading(false);
      setPrescriptionVerified(true);
      const chosenDoc = doctors.find(d => d.id === selectedDocId);
      const docName = chosenDoc ? chosenDoc.name : "Dr. Aditi Sharma";
      setPrescriptionExtracted(
        `Verified: Valid Rx Prescription for ${reserveItem?.brandName || 'Medication'} issued by ${docName}.`
      );
    }, 1500);
  };

  const handleReserveSubmit = async (e) => {
    e.preventDefault();
    setReserveError("");
    setReserveSuccess("");

    const token = sessionStorage.getItem("medifind_token");
    if (!token) {
      setReserveError("You must be logged in to make a reservation hold.");
      return;
    }

    if (!reserveItem) return;

    if (reserveQty <= 0) {
      setReserveError("Quantity must be greater than zero.");
      return;
    }

    if (reserveQty > reserveItem.quantity) {
      setReserveError(`Cannot reserve more than available stock (${reserveItem.quantity}).`);
      return;
    }

    // Prescription validation
    if (isPrescriptionRequired(reserveItem)) {
      if (!selectedDocId) {
        setReserveError("Prescribing Doctor is required for this restricted medication.");
        return;
      }
      if (!prescriptionFile || !prescriptionVerified) {
        setReserveError("You must upload and verify a valid Doctor Prescription file.");
        return;
      }
    }

    try {
      const res = await createReservation(id, reserveItem.variantId, reserveQty);
      
      let successMsg = `Successfully reserved ${reserveQty} unit(s) of ${reserveItem.brandName}! Hold ID: ${res.reservationId}. Expires at: ${new Date(res.expiresAt).toLocaleTimeString()}`;
      if (isPrescriptionRequired(reserveItem)) {
        successMsg += ` (Prescription Verified via ${doctors.find(d => d.id === selectedDocId)?.name || 'Doctor'})`;
      }
      
      setReserveSuccess(successMsg);
      setReserveItem(null);
      setReserveQty(1);
      setSelectedDocId("");
      setPrescriptionFile(null);
      setPrescriptionVerified(false);
      setPrescriptionExtracted("");
      loadDetails(); // Refresh inventory stock levels
    } catch (err) {
      setReserveError(err.response?.data?.error || "Failed to make reservation hold. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (error || !pharmacy) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 max-w-lg mx-auto">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-red-400 mb-2">Error Loading Details</h3>
          <p className="text-slate-400 mb-6">{error || "Pharmacy details not found."}</p>
          <button onClick={() => navigate(-1)} className="btn btn-outline flex items-center gap-2 mx-auto">
            <CornerUpLeft className="w-4 h-4" /> Go Back
          </button>
        </div>
      </div>
    );
  }

  // Calculate average rating
  const avgRating = pharmacy.reviews?.length > 0
    ? (pharmacy.reviews.reduce((acc, r) => acc + r.rating, 0) / pharmacy.reviews.length).toFixed(1)
    : "N/A";

  // Check opening hours text
  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [hrs, mins] = timeStr.split(":");
    const hour = parseInt(hrs, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${mins} ${ampm}`;
  };

  const hoursText = pharmacy.is24Hour 
    ? "Open 24 Hours" 
    : `Open Daily: ${formatTime(pharmacy.openTime)} - ${formatTime(pharmacy.closeTime)}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-slate-100 animate-fade-in">
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors mb-6 text-sm"
      >
        <CornerUpLeft className="w-4 h-4" /> Back to list
      </button>

      {/* Header Panel */}
      <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                {pharmacy.name}
              </h1>
              {pharmacy.verified && (
                <span className="flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Network
                </span>
              )}
            </div>

            <p className="text-slate-400 flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-slate-500" /> {pharmacy.address}
            </p>

            <div className="flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Phone className="w-4 h-4 text-slate-500" /> {pharmacy.phone}
              </span>
              <span className="flex items-center gap-1.5 text-slate-300">
                <Clock className="w-4 h-4 text-slate-500" /> {hoursText}
              </span>
              {pharmacy.isOpenNow !== undefined && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  pharmacy.isOpenNow 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                    : "bg-red-500/10 text-red-400 border border-red-500/20"
                }`}>
                  {pharmacy.isOpenNow ? "Open Now" : "Closed"}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end justify-center bg-slate-950/40 border border-slate-800 p-4 rounded-2xl md:min-w-[150px]">
            <div className="flex items-center gap-1 text-amber-400 font-black text-3xl mb-1">
              <Star className="w-7 h-7 fill-amber-400" />
              <span>{avgRating}</span>
            </div>
            <span className="text-slate-400 text-xs">{pharmacy.reviews?.length || 0} customer reviews</span>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Details, Inventory, Reviews) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Inventory Catalog section */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <CalendarRange className="w-5 h-5 text-emerald-400" /> In-Store Inventory Available
            </h2>

            {pharmacy.inventories?.length === 0 ? (
              <p className="text-slate-500 text-center py-6">No medicines cataloged in inventory for this pharmacy.</p>
            ) : (
              <div className="space-y-4">
                {pharmacy.inventories?.map((item) => (
                  <div 
                    key={item.variantId}
                    className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-700 transition-colors flex flex-col md:flex-row justify-between md:items-center gap-4"
                  >
                    <div>
                      <div className="font-bold text-white text-base mb-0.5">{item.brandName}</div>
                      <p className="text-xs text-slate-400 mb-2">
                        {item.strength} • {item.form} • {item.manufacturer}
                      </p>
                       {item.genericName && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                            {item.genericName.includes('-') ? item.genericName.split('-')[0].trim() : item.genericName}
                          </span>
                          {item.genericName.includes('-') && (
                            <span className="text-[10px] bg-sky-900/30 text-sky-400 px-2 py-0.5 rounded border border-sky-800/80">
                              {item.genericName.split('-')[1].trim()}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex md:flex-col justify-between items-end gap-2 text-right">
                      <div>
                        <span className="text-slate-400 text-xs block">Price</span>
                        <span className="text-white font-extrabold text-lg">₹{item.price.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                          item.isLowStock 
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {item.quantity} available
                        </span>
                        
                        <button
                          onClick={() => {
                            setReserveItem(item);
                            setReserveQty(1);
                            setReserveSuccess("");
                            setReserveError("");
                          }}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3 rounded-lg text-xs transition duration-200"
                        >
                          Reserve
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reservation Modal Backdrop & Box */}
          {reserveItem && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 relative overflow-hidden animate-zoom-in">
                <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-full blur-2xl" />
                <h3 className="text-lg font-bold text-white mb-1">Make a Medicine Hold</h3>
                <p className="text-xs text-slate-400 mb-4">
                  Hold quantity of <strong>{reserveItem.brandName}</strong> at {pharmacy.name}.
                </p>

                {reserveError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-2.5 rounded-lg text-xs mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{reserveError}</span>
                  </div>
                )}

                <form onSubmit={handleReserveSubmit} className="space-y-4">
                  <div>
                    <label className="block text-slate-300 text-xs font-semibold mb-1.5">
                      Select Quantity (Max {reserveItem.quantity})
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={reserveItem.quantity}
                      value={reserveQty}
                      onChange={(e) => setReserveQty(parseInt(e.target.value) || 1)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-bold text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {isPrescriptionRequired(reserveItem) && (
                    <div className="space-y-3 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
                      <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold">
                        <AlertCircle className="w-4 h-4" /> Prescription Required
                      </div>
                      
                      <div>
                        <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">
                          Prescribing Doctor
                        </label>
                        <select
                          value={selectedDocId}
                          onChange={(e) => setSelectedDocId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white text-xs focus:border-emerald-500 focus:outline-none"
                        >
                          <option value="">-- Choose Prescribing Doctor --</option>
                          {doctors.map(d => (
                            <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">
                          Upload Prescription Slip
                        </label>
                        <div className="flex items-center gap-2">
                          <label className={`flex-1 flex items-center justify-center gap-2 bg-slate-900 border border-dashed rounded-lg p-2 text-xs cursor-pointer transition ${
                            selectedDocId 
                              ? 'hover:bg-slate-850 border-slate-750 hover:border-slate-600 text-slate-300' 
                              : 'border-slate-850 text-slate-600 cursor-not-allowed opacity-50'
                          }`}>
                            <Upload className="w-4 h-4 text-emerald-500" />
                            <span>{prescriptionFile ? prescriptionFile.name : 'Select PDF or Image'}</span>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleFileUpload}
                              className="hidden"
                              disabled={!selectedDocId}
                            />
                          </label>
                        </div>
                      </div>

                      {prescriptionUploading && (
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-emerald-500 border-t-transparent"></div>
                          <span>Simulating Prescription OCR extraction...</span>
                        </div>
                      )}

                      {prescriptionVerified && prescriptionExtracted && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-lg text-[10px] text-emerald-450 flex items-start gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          <span className="text-emerald-400">{prescriptionExtracted}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
                    <p>• Emergency holds last for <strong>30 minutes</strong> before auto-release.</p>
                    <p>• Present your identity or prescription code at the counter to collect.</p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setReserveItem(null)}
                      className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold py-2 rounded-lg text-xs transition duration-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-xs transition duration-200"
                    >
                      Confirm Hold
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Success messages for reservation */}
          {reserveSuccess && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-sm flex flex-col gap-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="w-5 h-5" /> Hold Completed Successfully!
              </div>
              <p className="text-xs text-slate-300">{reserveSuccess}</p>
              <button 
                onClick={() => navigate("/dashboard")} 
                className="mt-2 text-xs bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-bold py-1 px-3 rounded-lg w-max transition duration-200"
              >
                Go to Dashboard
              </button>
            </div>
          )}

          {/* Reviews List & Submission */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" /> Patient Feedback & Reviews
            </h2>

            {/* Submit review form */}
            <form onSubmit={handleReviewSubmit} className="bg-slate-950/30 border border-slate-850 p-4 rounded-xl mb-6 space-y-4">
              <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Write a Review</h3>
              
              {reviewSubmitError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-2.5 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{reviewSubmitError}</span>
                </div>
              )}

              {reviewSubmitSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-2.5 rounded-lg text-xs flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                  <span>Review submitted successfully! Thank you for your feedback.</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="text-slate-300 text-xs font-medium">Rating:</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition"
                    >
                      <Star 
                        className={`w-6 h-6 ${
                          star <= rating 
                            ? "text-amber-400 fill-amber-400 scale-110" 
                            : "text-slate-600 hover:text-slate-500"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <textarea
                  placeholder="Share your experience (medicine availability, queue times, customer service)..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  rows="3"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <button 
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded-lg text-xs transition duration-200"
              >
                Submit Review
              </button>
            </form>

            {/* List Reviews */}
            <div className="space-y-4">
              {pharmacy.reviews?.length === 0 ? (
                <p className="text-slate-500 text-center py-4 text-xs">No reviews submitted yet. Be the first to share feedback!</p>
              ) : (
                pharmacy.reviews?.map((review) => (
                  <div key={review.id} className="p-4 rounded-xl bg-slate-950/20 border border-slate-850">
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="font-bold text-xs text-white">
                        {review.reviewerName || "Verified Patient"}
                      </div>
                      <div className="flex gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3.5 h-3.5 ${
                              i < review.rating ? "fill-amber-400" : "text-slate-700"
                            }`} 
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{review.comment}</p>
                    <span className="text-[10px] text-slate-500 block mt-2 text-right">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column (Location and Interactive Maps) */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex flex-col h-[400px]">
            <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Navigation className="w-4 h-4 text-emerald-400 animate-pulse" /> Location & Directions
            </h2>

            <div className="flex-1 w-full relative mb-4 rounded-xl overflow-hidden min-h-[220px]">
              <MediMapContainer
                userLocation={userLocation}
                pharmacies={[pharmacy]}
                selectedPharmacyId={pharmacy.id}
                center={{ lat: pharmacy.latitude, lng: pharmacy.longitude }}
              />
            </div>

            <div className="space-y-3.5">
              <a
                href={getDirectionsUrl(
                  userLocation?.lat,
                  userLocation?.lng,
                  pharmacy.latitude,
                  pharmacy.longitude,
                  pharmacy.name + ", " + pharmacy.address + (pharmacy.city ? ", " + pharmacy.city : "") + (pharmacy.state ? ", " + pharmacy.state : "") + (pharmacy.pincode ? " - " + pharmacy.pincode : "")
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition duration-200"
              >
                <Navigation className="w-4 h-4" /> Open in Google Maps
              </a>

              <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl text-xs space-y-1">
                <span className="text-slate-400 block font-medium">Address Coordinates</span>
                <code className="text-slate-300 block font-mono text-[10px]">
                  Lat: {pharmacy.latitude.toFixed(6)}, Lng: {pharmacy.longitude.toFixed(6)}
                </code>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
