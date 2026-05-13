import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { IndianPhoneInput } from "@/components/ui/IndianPhoneInput";
import { toast } from "react-toastify";
import { BASE_URL_IMAGE } from "@/constants/api";
import { getAllRolesList, getProfileById, type RoleListItem } from "@/services/authService";
import { updateEmployee } from "@/services/employeeService";
import { getShiftsTimesList, type ShiftTimeBatch } from "@/services/batchService";
import { extractIndian10Digits, isValidIndianPhone, toIndianE164 } from "@/utils/indianPhone";

function isoDateToInputValue(iso: string | undefined): string {
  if (!iso) return "";
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(iso);
  if (m) return m[1];
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${y}-${mo}-${da}`;
}

function resolveProfileImageUrl(filename: string | null | undefined): string | null {
  if (!filename?.trim()) return null;
  const f = filename.trim();
  if (f.startsWith("http")) return f;
  return `${BASE_URL_IMAGE}${f.replace(/^\//, "")}`;
}

type SelectOption = {
  value: string;
  label: string;
};

const genderOptions: SelectOption[] = [
  { value: "", label: "Select gender" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const bloodGroupOptions: SelectOption[] = [
  { value: "", label: "Select blood group" },
  { value: "A+", label: "A+" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B-", label: "B-" },
  { value: "O+", label: "O+" },
  { value: "O-", label: "O-" },
  { value: "AB+", label: "AB+" },
  { value: "AB-", label: "AB-" },
];

function formatRoleLabel(name: string): string {
  const t = name.trim();
  if (!t) return "";
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}

function isStudentRoleName(name: string | undefined): boolean {
  return String(name ?? "").trim().toLowerCase() === "student";
}

export function EditEmployee() {
  const navigate = useNavigate();
  const params = useParams();
  const employeeId = params.employeeId ?? "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentMobileNumber, setParentMobileNumber] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [roleId, setRoleId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [roles, setRoles] = useState<RoleListItem[]>([]);
  const [batches, setBatches] = useState<ShiftTimeBatch[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [batchesError, setBatchesError] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [serverPhotoUrl, setServerPhotoUrl] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileFetchToken, setProfileFetchToken] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const serverPhotoAtLoadRef = useRef<string | null>(null);

  useEffect(() => {
    if (!employeeId) return;

    let cancelled = false;

    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError(null);
        const res = await getProfileById(employeeId);
        if (cancelled) return;

        if (!res.status || !res.data) {
          const msg = res.message || "Failed to load employee profile";
          setProfileError(msg);
          toast.error(msg);
          return;
        }

        const p = res.data;
        setName(String(p.name ?? ""));
        setEmail(String(p.email ?? ""));
        setMobileNo(extractIndian10Digits(String(p.mobileNo ?? "")));
        setParentName(String(p.parentName ?? ""));
        setParentMobileNumber(extractIndian10Digits(String(p.parentMobileNumber ?? "")));
        setDob(isoDateToInputValue(p.dob));
        setGender(String(p.gender ?? "").toLowerCase());
        setLocation(String(p.location ?? ""));
        setBloodGroup(String(p.bloodGroup ?? ""));
        setRoleId(String(p.role ?? ""));
        const selectedBatchId =
          typeof p.batch === "string"
            ? p.batch
            : p.batch && typeof p.batch === "object" && "_id" in p.batch
              ? String(p.batch._id ?? "")
              : "";
        setBatchId(String(selectedBatchId));
        setPassword("");
        setProfileImage(null);
        setProfilePreview(null);
        setPhotoRemoved(false);
        if (photoInputRef.current) photoInputRef.current.value = "";
        const url = resolveProfileImageUrl(p.profileImage ?? null);
        serverPhotoAtLoadRef.current = url;
        setServerPhotoUrl(url);
      } catch {
        if (cancelled) return;
        const msg = "Failed to load employee profile";
        setProfileError(msg);
        toast.error(msg);
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [employeeId, profileFetchToken]);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        setRolesLoading(true);
        setRolesError(null);
        const rolesData = await getAllRolesList();
        const raw = rolesData?.data?.roles ?? rolesData?.roles ?? [];
        setRoles(raw.filter((r) => !isStudentRoleName(r?.name)));
      } catch {
        setRolesError("Failed to load roles.");
        setRoles([]);
      } finally {
        setRolesLoading(false);
      }

      try {
        setBatchesLoading(true);
        setBatchesError(null);
        const batchesData = await getShiftsTimesList(1, 100, "");
        setBatches(batchesData?.data?.batches ?? batchesData?.batches ?? []);
      } catch {
        setBatchesError("Failed to load batches.");
        setBatches([]);
      } finally {
        setBatchesLoading(false);
      }
    };

    fetchDropdownData();
  }, []);

  useEffect(() => {
    if (rolesLoading || roles.length === 0 || !roleId) return;
    const exists = roles.some((r) => String(r._id) === String(roleId));
    if (!exists) setRoleId("");
  }, [roles, rolesLoading, roleId]);

  const handleImageFile = (file: File | null) => {
    if (!file) {
      setProfileImage(null);
      setProfilePreview(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (e.g. JPG, PNG).");
      if (photoInputRef.current) photoInputRef.current.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProfilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    setProfileImage(file);
    setPhotoRemoved(false);
  };

  const clearProfilePhoto = () => {
    const hadNewPick = Boolean(profileImage || profilePreview);
    setProfileImage(null);
    setProfilePreview(null);
    if (photoInputRef.current) photoInputRef.current.value = "";
    if (hadNewPick) {
      setServerPhotoUrl(serverPhotoAtLoadRef.current);
      setPhotoRemoved(false);
    } else {
      setServerPhotoUrl(null);
      setPhotoRemoved(Boolean(serverPhotoAtLoadRef.current));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!employeeId) {
      toast.error("Employee id is missing from route");
      return;
    }
    if (!name.trim()) return toast.warning("Please enter employee name");
    if (!email.trim()) return toast.warning("Please enter email");
    if (!mobileNo.trim()) return toast.warning("Please enter mobile number");
    if (!isValidIndianPhone(mobileNo)) return toast.warning("Mobile number must be 10 digits");
    if (!parentName.trim()) return toast.warning("Please enter parent name");
    if (!parentMobileNumber.trim()) return toast.warning("Please enter parent mobile number");
    if (!isValidIndianPhone(parentMobileNumber)) return toast.warning("Parent mobile number must be 10 digits");
    if (!dob) return toast.warning("Please select date of birth");
    if (!gender) return toast.warning("Please select gender");
    if (!location.trim()) return toast.warning("Please enter location");
    if (!bloodGroup.trim()) return toast.warning("Please select blood group");
    if (!roleId) return toast.warning("Please select role");

    try {
      setSubmitting(true);
      const res = (await updateEmployee({
        id: employeeId,
        name: name.trim(),
        email: email.trim(),
        password: password.trim() || undefined,
        gender,
        mobileNo: toIndianE164(mobileNo),
        parentName: parentName.trim(),
        parentMobileNumber: toIndianE164(parentMobileNumber),
        dob,
        location: location.trim(),
        bloodGroup,
        role: roleId,
        batch: batchId.trim(),
        profileImage: profileImage ?? undefined,
        removeProfileImage: photoRemoved && !profileImage,
      })) as { status?: boolean; message?: string };

      if (res?.status === false) {
        toast.error(res?.message || "Failed to update employee");
        return;
      }

      toast.success(res?.message || "Employee updated successfully");
      navigate("/employees");
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { message?: string } } })?.response?.data;
      toast.error(typeof data?.message === "string" ? data.message : "Failed to update employee");
    } finally {
      setSubmitting(false);
    }
  };

  if (!employeeId) {
    return (
      <div className="w-full max-w-full space-y-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[24px] font-semibold text-primary sm:text-[26px]">
            Employees / Edit Employee
          </h1>
          <p className="text-sm text-red-600">Employee id is missing from the URL.</p>
        </div>
        <Button type="button" className="h-11 rounded-full px-8 text-sm font-semibold" onClick={() => navigate("/employees")}>
          Back to employees
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-[24px] font-semibold text-primary sm:text-[26px]">
          Employees / Edit Employee
        </h1>
        <p className="text-sm text-[#6E6B8F]">Update employee details.</p>
      </div>

      {profileLoading ? (
        <div
          className="rounded-[24px] border border-border bg-rectangle p-8 text-center text-sm text-[#6E6B8F] shadow-card sm:p-12"
          aria-busy="true"
        >
          Loading employee profile…
        </div>
      ) : profileError ? (
        <div className="rounded-[24px] border border-border bg-rectangle p-6 shadow-card sm:p-8">
          <p className="text-center text-sm text-red-600">{profileError}</p>
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              className="h-11 rounded-full px-8 text-sm font-semibold"
              onClick={() => {
                setProfileError(null);
                setProfileFetchToken((t) => t + 1);
              }}
            >
              Retry
            </Button>
          </div>
        </div>
      ) : (
      <form
        onSubmit={handleSubmit}
        className="rounded-[24px] border border-border bg-rectangle p-4 shadow-card sm:p-6 lg:p-8"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
          <div>
            <label htmlFor="empName" className="mb-1 block text-sm font-medium text-[#211F54]">
              Employee Name
            </label>
            <Input
              id="empName"
              placeholder="Employee Name"
              className="h-11 rounded-xl"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="empEmail" className="mb-1 block text-sm font-medium text-[#211F54]">
              Email ID
            </label>
            <Input
              id="empEmail"
              type="email"
              placeholder="Email ID"
              className="h-11 rounded-xl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="empPassword" className="mb-1 block text-sm font-medium text-[#211F54]">
              Password <span className="font-normal text-[#6E6B8F]">(optional)</span>
            </label>
            <PasswordInput
              id="empPassword"
              placeholder="Leave blank to keep current password"
              className="h-11 rounded-xl"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showAriaLabel="Show password"
              hideAriaLabel="Hide password"
            />
          </div>

          <div>
            <label htmlFor="empMobile" className="mb-1 block text-sm font-medium text-[#211F54]">
              Mobile No.
            </label>
            <IndianPhoneInput id="empMobile" value={mobileNo} onChange={setMobileNo} />
          </div>

          <div>
            <label htmlFor="empParentName" className="mb-1 block text-sm font-medium text-[#211F54]">
              Parents Name
            </label>
            <Input
              id="empParentName"
              placeholder="Parents Name"
              className="h-11 rounded-xl"
              value={parentName}
              onChange={(e) => setParentName(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="empParentMobile" className="mb-1 block text-sm font-medium text-[#211F54]">
              Parents Mobile No.
            </label>
            <IndianPhoneInput
              id="empParentMobile"
              placeholder="Parent mobile number"
              value={parentMobileNumber}
              onChange={setParentMobileNumber}
            />
          </div>

          <div>
            <label htmlFor="empDob" className="mb-1 block text-sm font-medium text-[#211F54]">
              Date of Birth
            </label>
            <Input
              id="empDob"
              type="date"
              className="h-11 rounded-xl"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="empGender" className="mb-1 block text-sm font-medium text-[#211F54]">
              Gender
            </label>
            <select
              id="empGender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#D4D2E3] bg-rectangle px-3 text-sm text-[#211F54] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              {genderOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="empRole" className="mb-1 block text-sm font-medium text-[#211F54]">
              Role
            </label>
            <select
              id="empRole"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#D4D2E3] bg-rectangle px-3 text-sm text-[#211F54] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              disabled={rolesLoading}
            >
              <option value="">Select role</option>
              {roles.map((r) => (
                <option key={r._id} value={r._id}>
                  {formatRoleLabel(String(r.name ?? ""))}
                </option>
              ))}
            </select>
            {rolesError ? <p className="mt-1 text-xs text-red-500">{rolesError}</p> : null}
          </div>

          <div>
            <label htmlFor="empBloodGroup" className="mb-1 block text-sm font-medium text-[#211F54]">
              Blood Group
            </label>
            <select
              id="empBloodGroup"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#D4D2E3] bg-rectangle px-3 text-sm text-[#211F54] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              {bloodGroupOptions.map((opt) => (
                <option key={opt.value || "placeholder"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="empBatchId" className="mb-1 block text-sm font-medium text-[#211F54]">
              Batch <span className="font-normal text-[#6E6B8F]">(optional)</span>
            </label>
            <select
              id="empBatchId"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#D4D2E3] bg-rectangle px-3 text-sm text-[#211F54] outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              disabled={batchesLoading}
            >
              <option value="">Select batch</option>
              {batches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.name} ({b.startTime}-{b.endTime})
                </option>
              ))}
            </select>
            {batchesError ? <p className="mt-1 text-xs text-red-500">{batchesError}</p> : null}
          </div>

          <div>
            <label htmlFor="empLocation" className="mb-1 block text-sm font-medium text-[#211F54]">
              Location
            </label>
            <Input
              id="empLocation"
              placeholder="Location"
              className="h-11 rounded-xl"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <ImageUpload
            ref={photoInputRef}
            id="editEmployeePhoto"
            className="md:col-span-2"
            label="Upload Employee Photo"
            previewUrl={profilePreview ?? serverPhotoUrl}
            onFileChange={handleImageFile}
            onClear={clearProfilePhoto}
            hasFile={Boolean(profileImage)}
            previewAlt="Employee photo preview"
            disabled={submitting || profileLoading}
            onPreviewError={() => setServerPhotoUrl(null)}
          />
        </div>

        <div className="mt-6 flex flex-col items-center justify-end gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-full border-[#D4D2E3] px-6 text-sm font-semibold text-[#211F54]"
            onClick={() => navigate("/employees")}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="h-11 rounded-full px-8 text-sm font-semibold"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
      )}
    </div>
  );
}

