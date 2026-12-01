
import { useRef, useState } from "react";

import DonorSidebar from "../../components/donor/DonorSidebar";
import DonorHeader from "../../components/donor/DonorHeader";
import api from "../../services/api";

// Food categories
const categories = [
  { label: "Prepared", icon: "soup_kitchen" },
  { label: "Bakery", icon: "bakery_dining" },
  { label: "Fruits", icon: "nutrition" },
  { label: "Vegetables", icon: "psychiatry" },
  { label: "Dairy", icon: "egg" },
  { label: "Packaged", icon: "inventory_2" },
  { label: "Other", icon: "more_horiz" },
];

// Storage temperature options
const temperatures = [
  {
    id: "room",
    title: "Room Temp",
    subtitle: "Ambient / Dry Pantry (18–22°C)",
    description: "For suitable food stored at room temperature.",
    icon: "thermostat",
  },
  {
    id: "chilled",
    title: "Refrigerated",
    subtitle: "Chilled (2°C to 4°C)",
    description: "For food that requires refrigerated storage.",
    icon: "ac_unit",
  },
  {
    id: "frozen",
    title: "Frozen",
    subtitle: "Deep Chill (Below -18°C)",
    description: "For food that must remain frozen.",
    icon: "severe_cold",
  },
];

// Dietary and allergen options
const dietaryOptions = [
  "Vegetarian",
  "Vegan",
  "Contains Wheat / Gluten",
  "Dairy-Free",
  "Nut-Free Kitchen",
  "Halal",
  "Kosher",
  "Contains Dairy & Eggs",
];

// Reusable form section
function FormSection({ number, icon, title, children, note }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-[0_3px_15px_rgba(38,58,50,0.05)] max-sm:p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#263A32]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4EBDD] text-[#21865B]">
            <span className="material-symbols-outlined text-lg">
              {icon}
            </span>
          </span>
          {number}. {title}
        </h2>

        {note && (
          <span className="text-[9px] font-semibold uppercase tracking-wide text-[#657B71]">
            {note}
          </span>
        )}
      </div>

      {children}
    </section>
  );
}

// Reusable field label
function FieldLabel({ children }) {
  return (
    <span className="mb-1.5 block text-[10px] font-semibold text-[#526258]">
      {children}
    </span>
  );
}

function AddFoodDonation() {
  const fileInputRef = useRef(null);

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  // Food details: all fields start empty
  const [foodName, setFoodName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  // Quantity
  const [quantity, setQuantity] = useState("");
  const [measurement, setMeasurement] = useState("Kg");

  // Timing and temperature
  const [temperature, setTemperature] = useState("");
  const [preparationTime, setPreparationTime] = useState("");
  const [collectionDeadline, setCollectionDeadline] = useState("");

  // Dietary information
  const [allergens, setAllergens] = useState([]);

  // Pickup address and instructions
  const [pickupAddress, setPickupAddress] = useState("");
  const [accessInstructions, setAccessInstructions] = useState("");

  // Declaration and image
  const [declaration, setDeclaration] = useState(false);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [isSaved, setIsSaved] = useState(false);

  // Find the selected temperature option
  const selectedTemperature = temperatures.find(
    (item) => item.id === temperature
  );

  // Increase or decrease quantity
  const handleQuantityChange = (change) => {
    setQuantity((previous) =>
      String(Math.max(0, Number(previous || 0) + change))
    );
  };

  // Select or deselect dietary attributes
  const toggleAllergen = (option) => {
    setAllergens((previous) =>
      previous.includes(option)
        ? previous.filter((item) => item !== option)
        : [...previous, option]
    );
  };

  // Handle food image selection and preview
  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      alert("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    // Backend upload limit is 5 MB
    if (selectedFile.size > 5 * 1024 * 1024) {
      alert("Please select an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(selectedFile);
    setImagePreview(URL.createObjectURL(selectedFile));
  };

  // Reset every field after successful publication
  const resetForm = () => {
    setFoodName("");
    setCategory("");
    setDescription("");

    setQuantity("");
    setMeasurement("Kg");

    setTemperature("");
    setPreparationTime("");
    setCollectionDeadline("");

    setAllergens([]);

    setPickupAddress("");
    setAccessInstructions("");

    setDeclaration(false);

    setImage(null);

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setIsSaved(false);

    // Remove any previously saved draft
    localStorage.removeItem("sharebite-donation-draft");
  };

  // Save donation form as a browser draft
  const handleSaveDraft = () => {
    const draft = {
      foodName,
      category,
      description,
      quantity,
      measurement,
      temperature,
      preparationTime,
      collectionDeadline,
      allergens,
      pickupAddress,
      accessInstructions,
    };

    localStorage.setItem(
      "sharebite-donation-draft",
      JSON.stringify(draft)
    );

    setIsSaved(true);
    alert("Your donation draft has been saved in this browser.");
  };

  // Validate and publish donation through backend API
  const handlePublish = async (event) => {
    event.preventDefault();

    setSubmitError("");
    setSubmitSuccess("");

    if (!foodName.trim()) {
      setSubmitError("Please enter the food name.");
      return;
    }

    if (!category) {
      setSubmitError("Please select a food category.");
      return;
    }

    if (!description.trim()) {
      setSubmitError("Please enter a food description.");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setSubmitError("Please enter a quantity greater than zero.");
      return;
    }

    if (!temperature) {
      setSubmitError("Please select a storage temperature.");
      return;
    }

    if (!pickupAddress.trim()) {
      setSubmitError("Please enter the complete pickup address.");
      return;
    }

    if (!preparationTime || !collectionDeadline) {
      setSubmitError("Please select preparation and collection times.");
      return;
    }

    const preparationDate = new Date(preparationTime);
    const deadlineDate = new Date(collectionDeadline);

    if (
      Number.isNaN(preparationDate.getTime()) ||
      Number.isNaN(deadlineDate.getTime())
    ) {
      setSubmitError("Please enter valid preparation and collection dates.");
      return;
    }

    if (deadlineDate <= preparationDate) {
      setSubmitError(
        "Collection deadline must be later than preparation time."
      );
      return;
    }

    if (deadlineDate <= new Date()) {
      setSubmitError("Collection deadline must be in the future.");
      return;
    }

    if (!declaration) {
      setSubmitError(
        "Please confirm the food wholesomeness declaration."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("foodName", foodName.trim());
      formData.append("category", category);
      formData.append("description", description.trim());
      formData.append("quantity", String(Number(quantity)));
      formData.append("measurement", measurement);

      formData.append(
        "preparationTime",
        preparationDate.toISOString()
      );

      formData.append(
        "collectionDeadline",
        deadlineDate.toISOString()
      );

      formData.append("temperature", temperature);

      allergens.forEach((allergen) => {
        formData.append("allergens", allergen);
      });

      formData.append("pickupAddress", pickupAddress.trim());
      formData.append("accessInstructions", accessInstructions.trim());
      formData.append("declaration", String(declaration));

      if (image) {
        formData.append("image", image);
      }

      const response = await api("/donations", {
        method: "POST",
        body: formData,
      });

      // Clear all form data only after successful publication
      resetForm();

      setSubmitSuccess(
        response.message ||
        "Your food donation has been published successfully."
      );
    } catch (error) {
      setSubmitError(
        error.message || "Unable to publish your donation."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Illustrative impact estimate
  const estimatedMeals = Number(quantity) || 0;


  return (
    <div className="min-h-screen bg-[#FFF9EF] text-[#263A32]">
      <DonorSidebar />
      <DonorHeader />

      <main className="min-h-screen pt-20 lg:ml-72">
        <form onSubmit={handlePublish}>
          <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-8 py-6 pb-5 max-md:px-4">

            {/* Submission messages */}
            {submitError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {submitError}
              </div>
            )}

            {submitSuccess && (
              <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {submitSuccess}
              </div>
            )}

            {/* Page heading */}
            <section>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-[#657B71]">
                <span>Dashboard</span>
                <span>/</span>
                <span className="font-semibold text-[#21865B]">
                  Add Food Donation
                </span>
              </div>

              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#21865B]">
                    Food Donation Form
                  </div>

                  <h1 className="font-[Plus_Jakarta_Sans] text-3xl font-bold tracking-tight text-[#263A32] max-sm:text-2xl">
                    Share Your Surplus Food
                  </h1>

                  <p className="mt-2 max-w-2xl text-xs leading-5 text-[#657B71]">
                    List your extra food and let AI help find the right
                    organization.
                  </p>
                </div>

                <span className="flex items-center gap-1.5 rounded-full bg-[#EAF5EF] px-3 py-2 text-[10px] font-semibold text-[#21865B]">
                  <span className="material-symbols-outlined text-sm">
                    verified_user
                  </span>
                  Safe Harbor Protected
                </span>
              </div>
            </section>

            {/* Form and AI preview columns */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">

              {/* LEFT: Donation form */}
              <div className="flex min-w-0 flex-col gap-4 xl:col-span-8">

                {/* Section 1: Food details */}
                <FormSection
                  number="1"
                  icon="restaurant_menu"
                  title="Food Details"
                  note="Required Information"
                >
                  <div>
                    <FieldLabel>Food Name</FieldLabel>

                    <input
                      type="text"
                      value={foodName}
                      onChange={(event) => setFoodName(event.target.value)}
                      placeholder="Enter food item name"
                      required
                      className="w-full rounded-lg bg-[#FAF3E7] px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#21865B]/30"
                    />

                    <p className="mt-1 text-[9px] text-[#9AA69E]">
                      Enter a descriptive name for your food donation.
                    </p>
                  </div>

                  <div className="mt-4">
                    <FieldLabel>Category</FieldLabel>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                      {categories.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setCategory(item.label)}
                          className={`flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-[10px] font-semibold transition-colors ${category === item.label
                              ? "bg-[#21865B] text-white"
                              : "bg-[#FAF3E7] text-[#526258] hover:bg-[#EAF5EF]"
                            }`}
                        >
                          <span className="material-symbols-outlined text-lg">
                            {item.icon}
                          </span>
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <FieldLabel>
                      Food Description &amp; Preparation Notes
                    </FieldLabel>

                    <textarea
                      rows={4}
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="Describe preparation, packaging, ingredients, and handling..."
                      required
                      className="w-full resize-y rounded-lg bg-[#FAF3E7] px-3 py-3 text-xs leading-5 outline-none focus:ring-2 focus:ring-[#21865B]/30"
                    />
                  </div>
                </FormSection>

                {/* Section 2: Quantity */}
                <FormSection
                  number="2"
                  icon="scale"
                  title="Quantity & Volume"
                  note="Donation quantity"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel>Available Units / Count</FieldLabel>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(-1)}
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4EBDD] text-[#263A32] hover:bg-[#EEE2D0]"
                        >
                          −
                        </button>

                        <input
                          type="number"
                          min="1"
                          value={quantity}
                          onChange={(event) => setQuantity(event.target.value)}
                          placeholder="0"
                          required
                          className="h-10 min-w-0 flex-1 rounded-lg bg-[#FAF3E7] px-3 text-center text-sm font-bold outline-none focus:ring-2 focus:ring-[#21865B]/30"
                        />

                        <button
                          type="button"
                          onClick={() => handleQuantityChange(1)}
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4EBDD] text-[#263A32] hover:bg-[#EEE2D0]"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <FieldLabel>Measurement Metric</FieldLabel>

                      <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#F4EBDD] p-1">
                        {["Kg", "Portions", "Meals", "Boxes"].map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            onClick={() => setMeasurement(unit)}
                            className={`rounded-md py-2.5 text-[10px] font-semibold ${measurement === unit
                                ? "bg-[#21865B] text-white shadow-sm"
                                : "text-[#526258] hover:bg-white/70"
                              }`}
                          >
                            {unit}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#FAF3E7] p-3">
                    <span className="material-symbols-outlined text-xl text-[#835500]">
                      smart_toy
                    </span>

                    <div>
                      <p className="text-[10px] font-bold text-[#835500]">
                        Donation Quantity
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
                        Your entered quantity is {quantity || 0}{" "}
                        {measurement.toLowerCase()}.
                      </p>
                    </div>
                  </div>
                </FormSection>

                {/* Section 3: Image verification */}
                <FormSection
                  number="3"
                  icon="photo_camera"
                  title="Visual Quality Verification"
                  note="Image evidence"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="relative flex min-h-[190px] items-center justify-center overflow-hidden rounded-xl bg-[#FAF3E7]">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Selected donation food"
                          className="h-full max-h-[230px] w-full object-cover"
                        />
                      ) : (
                        <div className="px-4 text-center">
                          <span className="material-symbols-outlined text-4xl text-[#9AA69E]">
                            bakery_dining
                          </span>

                          <p className="mt-2 text-xs font-semibold text-[#526258]">
                            No food image selected
                          </p>

                          <p className="mt-1 text-[10px] text-[#9AA69E]">
                            Upload a clear image of your food batch.
                          </p>
                        </div>
                      )}

                      {image && (
                        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between rounded-lg bg-[#263A32]/85 px-3 py-2 text-white">
                          <span className="truncate text-[10px]">
                            {image.name}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              if (imagePreview) {
                                URL.revokeObjectURL(imagePreview);
                              }

                              setImage(null);
                              setImagePreview("");

                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                            aria-label="Remove image"
                          >
                            <span className="material-symbols-outlined text-base">
                              delete
                            </span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          fileInputRef.current?.click();
                        }
                      }}
                      className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCE8DF] bg-[#FAF3E7]/60 p-5 text-center transition-colors hover:bg-[#EAF5EF]"
                    >
                      <span className="material-symbols-outlined text-3xl text-[#21865B]">
                        cloud_upload
                      </span>

                      <p className="mt-2 text-xs font-semibold text-[#263A32]">
                        {image ? "Change food image" : "Upload food image"}
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
                        Browse files from your device.
                      </p>

                      <p className="mt-2 text-[9px] text-[#9AA69E]">
                        PNG, JPG, WEBP • Up to 5 MB
                      </p>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </div>

                  <p className="mt-3 flex items-center gap-2 text-[10px] text-[#657B71]">
                    <span className="material-symbols-outlined text-sm text-[#21865B]">
                      verified_user
                    </span>
                    Image review is a supporting check and does not certify food safety.
                  </p>
                </FormSection>

                {/* Section 4: Timing and temperature */}
                <FormSection
                  number="4"
                  icon="nest_clock_farsight_analog"
                  title="Timing & Thermal Storage"
                  note="Safe collection window"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label>
                      <FieldLabel>Preparation Time</FieldLabel>

                      <input
                        type="datetime-local"
                        value={preparationTime}
                        onChange={(event) =>
                          setPreparationTime(event.target.value)
                        }
                        required
                        className="w-full rounded-lg bg-[#FAF3E7] px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#21865B]/30"
                      />
                    </label>

                    <label>
                      <FieldLabel>Collection Deadline</FieldLabel>

                      <input
                        type="datetime-local"
                        value={collectionDeadline}
                        min={preparationTime || undefined}
                        onChange={(event) =>
                          setCollectionDeadline(event.target.value)
                        }
                        required
                        className="w-full rounded-lg bg-[#FAF3E7] px-3 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#21865B]/30"
                      />
                    </label>
                  </div>

                  <div className="mt-4">
                    <FieldLabel>
                      Current Holding Temperature Environment
                    </FieldLabel>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {temperatures.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTemperature(item.id)}
                          className={`rounded-xl p-3 text-left transition-colors ${temperature === item.id
                              ? "bg-[#EAF5EF] ring-2 ring-[#21865B]"
                              : "bg-[#FAF3E7] hover:bg-[#F4EBDD]"
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="material-symbols-outlined text-xl text-[#21865B]">
                              {item.icon}
                            </span>

                            <span
                              className={`h-4 w-4 rounded-full border-2 ${temperature === item.id
                                  ? "border-[#21865B] bg-[#21865B] ring-2 ring-white"
                                  : "border-[#BEC9C0]"
                                }`}
                            />
                          </div>

                          <p className="mt-2 text-xs font-bold text-[#263A32]">
                            {item.title}
                          </p>

                          <p className="mt-1 text-[9px] font-semibold text-[#657B71]">
                            {item.subtitle}
                          </p>

                          <p className="mt-2 text-[9px] leading-4 text-[#657B71]">
                            {item.description}
                          </p>
                        </button>
                      ))}
                    </div>

                    {selectedTemperature && (
                      <div className="mt-3 flex items-start gap-3 rounded-xl bg-[#EAF5EF] p-3">
                        <span className="material-symbols-outlined text-xl text-[#21865B]">
                          {selectedTemperature.icon}
                        </span>

                        <div>
                          <p className="text-xs font-bold text-[#263A32]">
                            Selected: {selectedTemperature.title}
                          </p>

                          <p className="mt-1 text-[10px] text-[#526258]">
                            {selectedTemperature.subtitle}
                          </p>

                          <p className="mt-1 text-[10px] leading-4 text-[#657B71]">
                            {selectedTemperature.description}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </FormSection>

                {/* Section 5: Location and dietary matrix */}
                <FormSection
                  number="5"
                  icon="local_shipping"
                  title="Location & Dietary Safety Matrix"
                  note="Allergen protection"
                >
                  <div className="rounded-xl bg-[#FAF3E7] p-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#21865B] text-white">
                        <span className="material-symbols-outlined">
                          location_on
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#263A32]">
                          Donation Pickup Location
                        </p>

                        <p className="mt-1 text-[10px] text-[#657B71]">
                          Enter the complete address where the recipient can collect the food.
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-[#DDF4E6] px-3 py-1.5 text-[9px] font-semibold text-[#21865B]">
                        Required
                      </span>
                    </div>

                    <div className="mt-3">
                      <FieldLabel>Complete Pickup Address</FieldLabel>

                      <textarea
                        rows={2}
                        value={pickupAddress}
                        onChange={(event) =>
                          setPickupAddress(event.target.value)
                        }
                        placeholder="Enter street, area, city and other address details..."
                        required
                        className="w-full resize-y rounded-lg bg-white px-3 py-3 text-xs leading-5 outline-none focus:ring-2 focus:ring-[#21865B]/30"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <FieldLabel>
                        Dietary Attributes &amp; Identified Allergens
                      </FieldLabel>

                      <span className="text-[9px] text-[#657B71]">
                        Select all that apply
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {dietaryOptions.map((option) => {
                        const selected = allergens.includes(option);
                        const isWarning = option.startsWith("Contains");

                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => toggleAllergen(option)}
                            className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-[10px] font-semibold transition-colors ${selected
                                ? isWarning
                                  ? "bg-[#FFE0B8] text-[#835500]"
                                  : "bg-[#21865B] text-white"
                                : "bg-[#F4EBDD] text-[#526258] hover:bg-[#EAF5EF]"
                              }`}
                          >
                            <span className="material-symbols-outlined text-xs">
                              {selected ? "check" : "add"}
                            </span>
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4">
                    <FieldLabel>Courier Access Instructions</FieldLabel>

                    <textarea
                      rows={3}
                      value={accessInstructions}
                      onChange={(event) =>
                        setAccessInstructions(event.target.value)
                      }
                      placeholder="Provide pickup and loading instructions..."
                      className="w-full resize-y rounded-lg bg-[#FAF3E7] px-3 py-3 text-xs leading-5 outline-none focus:ring-2 focus:ring-[#21865B]/30"
                    />
                  </div>
                </FormSection>

                {/* Food wholesomeness declaration */}
                <section className="rounded-2xl bg-[#F4EBDD] p-4">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={declaration}
                      onChange={(event) =>
                        setDeclaration(event.target.checked)
                      }
                      className="mt-1 h-4 w-4 accent-[#21865B]"
                    />

                    <span>
                      <span className="block text-xs font-bold text-[#263A32]">
                        Food Wholesomeness &amp; Bill Emerson Good Samaritan Act Declaration
                      </span>

                      <span className="mt-1 block text-[10px] leading-5 text-[#657B71]">
                        I confirm that the food information provided is
                        accurate and that the food has been handled and stored
                        according to applicable food safety requirements. I
                        understand that this declaration does not replace
                        applicable legal or food safety obligations.
                      </span>
                    </span>
                  </label>
                </section>
              </div>

              {/* RIGHT: AI matching preview */}
              <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-24 xl:col-span-4">

                {/* AI Match Preview: no fabricated results */}
                <section className="rounded-2xl bg-white p-4 shadow-[0_3px_15px_rgba(38,58,50,0.05)]">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-[#263A32]">
                      <span className="material-symbols-outlined text-xl text-[#21865B]">
                        hub
                      </span>
                      AI Match Preview
                    </h2>

                    <span className="h-2.5 w-2.5 rounded-full bg-[#F5A623]" />
                  </div>

                  <p className="mt-2 text-[10px] leading-4 text-[#657B71]">
                    Matching results are generated from your published
                    donations and recipient organization requirements.
                  </p>

                  <div className="mt-4 flex flex-col items-center rounded-xl bg-[#FAF3E7] px-4 py-7 text-center">
                    <span className="material-symbols-outlined text-4xl text-[#21865B]">
                      psychology
                    </span>

                    <p className="mt-3 text-xs font-bold text-[#263A32]">
                      No matching results yet
                    </p>

                    <p className="mt-2 max-w-[230px] text-[10px] leading-5 text-[#657B71]">
                      Publish your donation first. ShareBite AI will then
                      evaluate it against available recipient organizations.
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#EAF5EF] p-3">
                    <span className="material-symbols-outlined text-lg text-[#21865B]">
                      auto_awesome
                    </span>

                    <span className="text-[10px] font-semibold text-[#263A32]">
                      Smart matching activates after publication.
                    </span>
                  </div>
                </section>

                {/* Impact forecast */}
                <section className="rounded-2xl bg-white p-4 shadow-[0_3px_15px_rgba(38,58,50,0.05)]">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[#263A32]">
                    <span className="material-symbols-outlined text-[#21865B]">
                      co2
                    </span>
                    Donation Overview
                  </h2>

                  <div className="mt-3 rounded-xl bg-[#EAF5EF] p-3">
                    <p className="text-2xl font-bold text-[#21865B]">
                      {estimatedMeals}
                    </p>

                    <p className="text-[9px] font-semibold uppercase text-[#657B71]">
                      {measurement} Listed
                    </p>
                  </div>

                  <p className="mt-3 text-[10px] leading-4 text-[#657B71]">
                    This overview reflects the quantity currently entered
                    in your donation form.
                  </p>
                </section>

                {/* Dispatch best practices */}
                <section className="rounded-2xl bg-white p-4 shadow-[0_3px_15px_rgba(38,58,50,0.05)]">
                  <h2 className="text-xs font-bold text-[#263A32]">
                    Dispatch Best Practices
                  </h2>

                  <ul className="mt-3 flex flex-col gap-3">
                    {[
                      "Use suitable packaging to protect food during transit.",
                      "Keep the food information visible for collection.",
                      "Confirm the recipient's collection arrangements.",
                    ].map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2 text-[10px] leading-4 text-[#657B71]"
                      >
                        <span className="material-symbols-outlined text-sm text-[#21865B]">
                          check_circle
                        </span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </section>
              </aside>
            </div>

            {/* Bottom action bar */}
            <section className="sticky bottom-0 z-30 rounded-2xl border-t border-[#E8E2D6] bg-[#FFF9EF]/95 p-3 shadow-[0_-5px_20px_rgba(38,58,50,0.08)] backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF5EF] text-[#21865B]">
                    <span className="material-symbols-outlined">
                      volunteer_activism
                    </span>
                  </span>

                  <div>
                    <p className="text-[10px] font-bold text-[#263A32]">
                      Ready to broadcast surplus batch?
                    </p>

                    <p className="text-[9px] text-[#657B71]">
                      Review your details before publishing.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.history.back()}
                    className="rounded-lg px-3 py-2.5 text-xs font-semibold text-[#526258] hover:bg-[#F4EBDD]"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="flex items-center gap-1.5 rounded-lg bg-[#F4EBDD] px-3 py-2.5 text-xs font-semibold text-[#263A32] hover:bg-[#EEE2D0]"
                  >
                    <span className="material-symbols-outlined text-sm">
                      bookmark_border
                    </span>

                    {isSaved ? "Draft Saved" : "Save Draft"}
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-1.5 rounded-lg bg-[#21865B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#176C47] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-sm">
                      rocket_launch
                    </span>

                    {isSubmitting ? "Publishing..." : "Publish Donation"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AddFoodDonation;
