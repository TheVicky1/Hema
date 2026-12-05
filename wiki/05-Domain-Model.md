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

## Donor Eligibility Checklist

These are the domain rules HEMA uses when describing who can donate. The collection team still confirms eligibility with a screening before each donation.

- **Age:** 18-65 years.
- **Minimum weight:** 50 kg (110 lbs).
- **Donation intervals:** whole blood every 56 days (8 weeks); platelets up to 24 times per year.
- **Pre-donation wellness:** arrive well hydrated, eat an iron-rich meal, and complete a normal blood pressure screening.

The intervals and thresholds above match the figures published in `src/pages/HowItWorksPage.jsx` and `wiki/21-FAQ.md`. This checklist is documentation only, it does not replace the screening performed by a blood service.
