# Domain Model & Blood Compatibility Matrix

HEMA models donors, blood groups, and donation requests with medical reference accuracy and clean schema typing.

---

## 🩸 Blood Group Compatibility Reference Matrix

| Recipient Blood Group | Compatible Donor Blood Groups | Universal Type Status |
| :---: | :---: | :---: |
| **O-** | O- | Universal Red Cell Donor |
| **O+** | O-, O+ | |
| **A-** | O-, A- | |
| **A+** | O-, O+, A-, A+ | |
| **B-** | O-, B- | |
| **B+** | O-, O+, B-, B+ | |
| **AB-** | O-, A-, B-, AB- | |
| **AB+** | All Blood Groups (O-, O+, A-, A+, B-, B+, AB-, AB+) | Universal Recipient |

---

## 📋 Donor Entity Schema

```typescript
interface Donor {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  company?: string;
  bloodGroup: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  available: boolean;
  requested: boolean;
  donationCount: number;
  lastDonated: string;
}
```

---

## 📖 Terminology Glossary

- **Plasma & Platelets**: Blood components used for clotting disorders and trauma care.
- **Rh Factor**: Protein on red blood cells determining positive (+) or negative (-) blood type.
- **Universal Donor**: Blood group O-negative (O-), compatible with all red blood cell recipients.
- **Universal Recipient**: Blood group AB-positive (AB+), able to receive red blood cells from any group.
- **Whole Blood**: Unseparated blood containing red cells, white cells, platelets, and plasma.
