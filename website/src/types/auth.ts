export type UserAddress = {
  _id?: string;
  label?: string;
  fullName?: string;
  phone?: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
  deliveryNotes?: string;
  isDefault?: boolean;
};

export type AuthUser = {
  _id: string;
  name: string;
  email: string;
  mobileNo?: string;
  profileImage?: string | null;
  roleName?: string;
  activeRoleName?: string;
  addresses?: UserAddress[];
};
