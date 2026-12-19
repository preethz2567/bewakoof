import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import {
  createAddressApi,
  deleteAddressApi,
  fetchAddressesApi,
  updateAddressApi,
  updateProfileApi,
  type AddressDto,
  type AddressPayload,
} from "../api/ordersProfile";
import { Button } from "../components/ui/Button";

const EMPTY_ADDRESS: AddressPayload = {
  fullName: "",
  phone: "",
  pincode: "",
  line1: "",
  city: "",
  state: "",
  addressType: "Home",
  isDefault: false,
};

const ADDRESS_TYPES: Array<"Home" | "Work" | "Other"> = ["Home", "Work", "Other"];

export function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const qc = useQueryClient();

  // Profile edit state
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone ?? "");
    }
  }, [user]);

  const profileMutation = useMutation({
    mutationFn: () =>
      updateProfileApi({
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
      }),
    onSuccess: (updated) => {
      updateUser(updated);
      setProfileErr(null);
      setProfileMsg("Profile updated successfully.");
      setTimeout(() => setProfileMsg(null), 3000);
    },
    onError: (err: Error) => {
      setProfileMsg(null);
      setProfileErr(err.message || "Failed to update profile");
    },
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setProfileErr("Full name must be at least 2 characters.");
      return;
    }
    profileMutation.mutate();
  };

  // Addresses CRUD state
  const {
    data: addresses = [],
    isLoading: addrLoading,
    isError: addrError,
  } = useQuery({
    queryKey: ["addresses"],
    queryFn: fetchAddressesApi,
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AddressPayload>(EMPTY_ADDRESS);
  const [formErr, setFormErr] = useState<string | null>(null);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_ADDRESS,
      fullName: user?.fullName ?? "",
      phone: user?.phone ?? "",
      isDefault: addresses.length === 0,
    });
    setFormErr(null);
    setShowForm(true);
  };

  const openEditForm = (addr: AddressDto) => {
    setEditingId(addr.id);
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      pincode: addr.pincode,
      line1: addr.line1,
      city: addr.city,
      state: addr.state,
      addressType: addr.addressType,
      isDefault: addr.isDefault,
    });
    setFormErr(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormErr(null);
  };

  const saveAddressMutation = useMutation({
    mutationFn: async (payload: AddressPayload) => {
      if (editingId !== null) {
        return updateAddressApi(editingId, payload);
      }
      return createAddressApi(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      closeForm();
    },
    onError: (err: Error) => {
      setFormErr(err.message || "Could not save address");
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: (addr: AddressDto) =>
      updateAddressApi(addr.id, {
        fullName: addr.fullName,
        phone: addr.phone,
        pincode: addr.pincode,
        line1: addr.line1,
        city: addr.city,
        state: addr.state,
        addressType: addr.addressType,
        isDefault: true,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: (id: number) => deleteAddressApi(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
    },
  });

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.fullName.trim().length < 2) {
      setFormErr("Full name must be at least 2 characters.");
      return;
    }
    if (form.phone.trim().length < 7) {
      setFormErr("Enter a valid phone number.");
      return;
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setFormErr("Pincode must be exactly 6 digits.");
      return;
    }
    if (form.line1.trim().length < 5) {
      setFormErr("Address line must be at least 5 characters.");
      return;
    }
    if (form.city.trim().length < 2 || form.state.trim().length < 2) {
      setFormErr("City and state are required.");
      return;
    }
    setFormErr(null);
    saveAddressMutation.mutate({
      ...form,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      pincode: form.pincode.trim(),
      line1: form.line1.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-8 py-10">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-[12px] text-[#737373]">
        <Link to="/" className="hover:text-[#212121]">
          Home
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#212121]">My Profile</span>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left Sidebar */}
        <aside className="col-span-3 space-y-2 rounded border border-[#e0e0e0] bg-white p-4 self-start">
          <div className="border-b border-[#eeeeee] pb-3 mb-3">
            <p className="text-[11px] uppercase tracking-wider text-[#9e9e9e]">
              Logged in as
            </p>
            <p className="mt-0.5 text-[15px] font-bold text-[#212121]">
              {user?.fullName}
            </p>
            <p className="text-[12px] text-[#737373] truncate">{user?.email}</p>
          </div>
          <Link
            to="/profile"
            className="block rounded bg-[#fffde7] px-3 py-2 text-[13px] font-bold text-[#212121] border-l-4 border-[#fdd835]"
          >
            My Profile &amp; Addresses
          </Link>
          <Link
            to="/orders"
            className="block rounded px-3 py-2 text-[13px] font-medium text-[#424242] hover:bg-[#f5f5f5]"
          >
            My Orders
          </Link>
          <Link
            to="/wishlist"
            className="block rounded px-3 py-2 text-[13px] font-medium text-[#424242] hover:bg-[#f5f5f5]"
          >
            My Wishlist
          </Link>
          <button
            type="button"
            onClick={logout}
            className="w-full text-left rounded px-3 py-2 text-[13px] font-medium text-[#e53935] hover:bg-[#fff5f5]"
          >
            Logout
          </button>
        </aside>

        {/* Main Content */}
        <main className="col-span-9 space-y-8">
          {/* Account Details Form */}
          <section className="rounded border border-[#e0e0e0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#eeeeee] pb-4">
              <div>
                <h1 className="text-[20px] font-bold text-[#212121]">
                  My Profile
                </h1>
                <p className="mt-0.5 text-[13px] text-[#737373]">
                  Update your personal details and contact number.
                </p>
              </div>
              <span className="rounded bg-[#fff9c4] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#212121]">
                TriBe Ready
              </span>
            </div>

            <form onSubmit={handleProfileSubmit} className="mt-5 grid grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded border border-[#bdbdbd] px-3 py-2 text-[14px] text-[#212121] focus:border-[#212121] focus:outline-none"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded border border-[#bdbdbd] px-3 py-2 text-[14px] text-[#212121] focus:border-[#212121] focus:outline-none"
                  placeholder="10-digit mobile number"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#737373]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={user?.email ?? ""}
                  disabled
                  className="mt-1.5 w-full rounded border border-[#e0e0e0] bg-[#f7f7f7] px-3 py-2 text-[14px] text-[#737373] cursor-not-allowed"
                />
              </div>

              <div className="flex items-end justify-end gap-3">
                {profileErr && (
                  <span className="text-[12px] font-medium text-[#e53935]">
                    {profileErr}
                  </span>
                )}
                {profileMsg && (
                  <span className="text-[12px] font-semibold text-[#00c853]">
                    {profileMsg}
                  </span>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={profileMutation.isPending}
                >
                  {profileMutation.isPending ? "SAVING..." : "SAVE CHANGES"}
                </Button>
              </div>
            </form>
          </section>

          {/* Saved Addresses Section */}
          <section className="rounded border border-[#e0e0e0] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#eeeeee] pb-4">
              <div>
                <h2 className="text-[18px] font-bold text-[#212121]">
                  Saved Addresses
                </h2>
                <p className="mt-0.5 text-[13px] text-[#737373]">
                  Manage delivery addresses for faster checkout.
                </p>
              </div>
              {!showForm && (
                <Button variant="primary" size="sm" onClick={openAddForm}>
                  + ADD NEW ADDRESS
                </Button>
              )}
            </div>

            {/* Add / Edit Address Inline Form */}
            {showForm && (
              <form
                onSubmit={handleAddressSubmit}
                className="mt-5 rounded border border-[#fdd835] bg-[#fffef5] p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[14px] font-bold text-[#212121]">
                    {editingId !== null ? "Edit Address" : "Add New Address"}
                  </h3>
                  <button
                    type="button"
                    onClick={closeForm}
                    className="text-[12px] font-semibold text-[#737373] hover:text-[#212121]"
                  >
                    Cancel
                  </button>
                </div>

                {formErr && (
                  <div className="rounded border border-[#ffcdd2] bg-[#ffebee] px-3 py-2 text-[12px] font-medium text-[#c62828]">
                    {formErr}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#737373]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#bdbdbd] bg-white px-3 py-2 text-[13px] focus:border-[#212121] focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#737373]">
                      Mobile Number *
                    </label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#bdbdbd] bg-white px-3 py-2 text-[13px] focus:border-[#212121] focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#737373]">
                    Address (House No, Building, Street, Area) *
                  </label>
                  <input
                    type="text"
                    value={form.line1}
                    onChange={(e) =>
                      setForm({ ...form, line1: e.target.value })
                    }
                    className="mt-1 w-full rounded border border-[#bdbdbd] bg-white px-3 py-2 text-[13px] focus:border-[#212121] focus:outline-none"
                    placeholder="e.g. 221B Indiranagar 100 Feet Road"
                    required
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#737373]">
                      Pincode (6 digits) *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) =>
                        setForm({ ...form, pincode: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#bdbdbd] bg-white px-3 py-2 text-[13px] focus:border-[#212121] focus:outline-none"
                      placeholder="560038"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#737373]">
                      City *
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) =>
                        setForm({ ...form, city: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#bdbdbd] bg-white px-3 py-2 text-[13px] focus:border-[#212121] focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#737373]">
                      State *
                    </label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) =>
                        setForm({ ...form, state: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-[#bdbdbd] bg-white px-3 py-2 text-[13px] focus:border-[#212121] focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase text-[#737373] mr-1">
                      Address Type:
                    </span>
                    {ADDRESS_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm({ ...form, addressType: t })}
                        className={`rounded-full px-3.5 py-1 text-[12px] font-semibold border transition ${
                          form.addressType === t
                            ? "border-[#212121] bg-[#212121] text-white"
                            : "border-[#bdbdbd] bg-white text-[#424242] hover:border-[#212121]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 text-[13px] font-medium text-[#212121] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isDefault}
                      onChange={(e) =>
                        setForm({ ...form, isDefault: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#212121]"
                    />
                    Make this my default address
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" size="sm" onClick={closeForm}>
                    CANCEL
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={saveAddressMutation.isPending}
                  >
                    {saveAddressMutation.isPending
                      ? "SAVING..."
                      : editingId !== null
                        ? "UPDATE ADDRESS"
                        : "SAVE ADDRESS"}
                  </Button>
                </div>
              </form>
            )}

            {/* Address List */}
            <div className="mt-5">
              {addrLoading ? (
                <div className="py-8 text-center text-[13px] text-[#737373]">
                  Loading saved addresses...
                </div>
              ) : addrError ? (
                <div className="py-6 text-center text-[13px] text-[#e53935]">
                  Failed to load addresses.
                </div>
              ) : addresses.length === 0 ? (
                <div className="rounded border border-dashed border-[#bdbdbd] py-10 text-center">
                  <p className="text-[14px] font-semibold text-[#212121]">
                    No saved addresses yet
                  </p>
                  <p className="mt-1 text-[12px] text-[#737373]">
                    Add a delivery address to speed up your demo checkout.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`rounded border p-4 flex flex-col justify-between ${
                        addr.isDefault
                          ? "border-[#fdd835] bg-[#fffef7]"
                          : "border-[#e0e0e0] bg-white"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[14px] font-bold text-[#212121]">
                              {addr.fullName}
                            </span>
                            <span className="rounded bg-[#f0f0f0] px-2 py-0.5 text-[10px] font-bold uppercase text-[#424242]">
                              {addr.addressType}
                            </span>
                          </div>
                          {addr.isDefault && (
                            <span className="rounded bg-[#00c853]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#00a152]">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-[13px] text-[#424242] leading-relaxed">
                          {addr.line1}
                          <br />
                          {addr.city}, {addr.state} -{" "}
                          <span className="font-semibold">{addr.pincode}</span>
                        </p>
                        <p className="mt-1.5 text-[12px] text-[#737373]">
                          Mobile:{" "}
                          <span className="font-semibold text-[#212121]">
                            {addr.phone}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-3 border-t border-[#eeeeee] pt-3 text-[12px] font-bold">
                        <button
                          type="button"
                          onClick={() => openEditForm(addr)}
                          className="text-[#42a2a2] hover:underline"
                        >
                          EDIT
                        </button>
                        <span className="text-[#e0e0e0]">|</span>
                        <button
                          type="button"
                          onClick={() => deleteAddressMutation.mutate(addr.id)}
                          disabled={deleteAddressMutation.isPending}
                          className="text-[#e53935] hover:underline disabled:opacity-50"
                        >
                          REMOVE
                        </button>
                        {!addr.isDefault && (
                          <>
                            <span className="text-[#e0e0e0]">|</span>
                            <button
                              type="button"
                              onClick={() => setDefaultMutation.mutate(addr)}
                              disabled={setDefaultMutation.isPending}
                              className="text-[#212121] hover:underline disabled:opacity-50"
                            >
                              SET DEFAULT
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
