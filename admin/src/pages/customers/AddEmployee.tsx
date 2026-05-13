import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { IndianPhoneInput } from "@/components/ui/IndianPhoneInput";
import { toast } from "react-toastify";
import { registerEmployee } from "@/services/employeeService";
import { getAllRolesList, type RoleListItem } from "@/services/authService";
import { getShiftsTimesList, type ShiftTimeBatch } from "@/services/batchService";
import { isValidIndianPhone, toIndianE164 } from "@/utils/indianPhone";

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

export function AddEmployee() {
  const navigate = useNavigate();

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
  const [submitting, setSubmitting] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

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
  };

  const clearProfilePhoto = () => {
    setProfileImage(null);
    setProfilePreview(null);
    if (photoInputRef.current) photoInputRef.current.value = "";
  };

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
        const batchesData = await getShiftsTimesList(1, 10, "");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.warning("Please enter employee name");
      return;
    }
    if (!email.trim()) {
      toast.warning("Please enter email");
      return;
    }
    if (!password.trim()) {
      toast.warning("Please enter password");
      return;
    }
    if (!mobileNo.trim()) {
      toast.warning("Please enter mobile number");
      return;
    }
    if (!isValidIndianPhone(mobileNo)) {
      toast.warning("Mobile number must be 10 digits.");
      return;
    }
    if (!parentName.trim()) {
      toast.warning("Please enter parent name");
      return;
    }
    if (!parentMobileNumber.trim()) {
      toast.warning("Please enter parent mobile number");
      return;
    }
    if (!isValidIndianPhone(parentMobileNumber)) {
      toast.warning("Parent mobile number must be 10 digits.");
      return;
    }
    if (!dob) {
      toast.warning("Please select date of birth");
      return;
    }
    if (!gender) {
      toast.warning("Please select gender");
      return;
    }
    if (!location.trim()) {
      toast.warning("Please enter location");
      return;
    }
    if (!bloodGroup.trim()) {
      toast.warning("Please select blood group");
      return;
    }
    if (!roleId) {
      toast.warning("Please select role");
      return;
    }
    if (!batchId) {
      toast.warning("Please select batch");
      return;
    }

    try {
      setSubmitting(true);
      await registerEmployee({
        name: name.trim(),
        email: email.trim(),
        password,
        mobileNo: toIndianE164(mobileNo),
        parentName: parentName.trim(),
        parentMobileNumber: toIndianE164(parentMobileNumber),
        dob,
        gender,
        location: location.trim(),
        bloodGroup: bloodGroup.trim(),
        role: roleId,
        batch: batchId,
        profileImage,
      });
      toast.success("Employee registered successfully");
      navigate("/employees");
    } catch (error: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const message = (error as any)?.response?.data?.message ?? "Failed to register employee";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-full space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-[24px] font-semibold text-primary sm:text-[26px]">
          Employees / Add Employee
        </h1>
        <p className="text-sm text-[#6E6B8F]">
          Add a new employee with basic details and login password.
        </p>
      </div>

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
              Password
            </label>
            <PasswordInput
              id="empPassword"
              placeholder="Password"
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
              Batch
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
            id="employeePhoto"
            className="md:col-span-2"
            label="Upload Employee Photo"
            previewUrl={profilePreview}
            onFileChange={handleImageFile}
            onClear={clearProfilePhoto}
            hasFile={Boolean(profileImage)}
            previewAlt="Employee photo preview"
            disabled={submitting}
          />
        </div>

        <div className="mt-6 flex flex-col items-center justify-end gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-full border-[#D4D2E3] px-6 text-sm font-semibold text-[#211F54]"
            onClick={() => navigate("/employees")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="h-11 rounded-full px-8 text-sm font-semibold"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Save Employee"}
          </Button>
        </div>
      </form>
    </div>
  );
}

