// src/screens/Jobs/PostJobScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, Modal, ActivityIndicator
} from 'react-native';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../services/firebase/firebaseConfig';
import { useJobStore, JobPost } from '../../store/useJobStore';

const COLORS = {
  primary: '#0F766E',
  white: '#FFFFFF',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  lightGreen: '#E0F2F1',
  danger: '#EF4444',
  bg: '#F8FAFC',
};

const PLAN_LIST = [
  {
    key: 'basic',
    name: 'Basic Plan',
    icon: '📋',
    color: '#0F766E',
    tagline: 'Open-source job posting',
    features: [
      '📨 All applications forwarded directly to you',
      '🔓 No filtration - High volume candidates',
      '👤 Interview process is your responsibility',
      '🌍 Visible to all optometrists on platform',
      '✅ Admin verified listing',
    ],
  },
  {
    key: 'premium',
    name: 'Premium Plan',
    icon: '⭐',
    color: '#7C3AED',
    tagline: 'Filtered recruitment',
    badge: 'COMING SOON',
    features: [
      '🔍 Smart filter - App screens candidates',
      '📋 Curated shortlist of relevant candidates',
      '🎯 Filters by experience, skills & location',
      '📊 Detailed candidate analytics',
    ],
  },
  {
    key: 'collaborate',
    name: 'Collaborate Plan',
    icon: '🤝',
    color: '#B45309',
    tagline: 'End-to-End HR Solution',
    badge: 'COMING SOON',
    features: [
      '🏆 100% managed by our team',
      '📝 Automated MCQ tests in-app',
      '🎥 Online interview scheduling',
      '✅ Final candidates ready for onboarding',
    ],
  },
];

type OptionItem = { label: string; value: string };

const EMPLOYER_TYPES: OptionItem[] = [
  { label: '🏥 Hospital',           value: 'Hospital' },
  { label: '🏨 Clinic',             value: 'Clinic' },
  { label: '👨‍⚕️ Private Practice',  value: 'Private Practice' },
  { label: '🌍 NGO',                value: 'NGO' },
];

const JOB_TYPES: OptionItem[] = [
  { label: '🕐 Full-time',  value: 'Full-time' },
  { label: '🕒 Part-time',  value: 'Part-time' },
  { label: '📋 Contract',   value: 'Contract' },
  { label: '🔄 Locum',      value: 'Locum' },
];

const EXP_LEVELS: OptionItem[] = [
  { label: '🌱 Fresher (0-1 yr)',     value: 'Fresher' },
  { label: '🌿 Mid-level (2-4 yrs)',  value: 'Mid-level' },
  { label: '🌳 Senior (5+ yrs)',      value: 'Senior' },
];

const SALARY_PERIODS: OptionItem[] = [
  { label: 'Per Month',  value: 'Per Month' },
  { label: 'Per Annum',  value: 'Per Annum' },
];

const CURRENCIES: OptionItem[] = [
  { label: 'INR ₹',   value: 'INR ₹' },
  { label: 'USD $',   value: 'USD $' },
  { label: 'GHS ₵',   value: 'GHS ₵' },
  { label: 'NGN ₦',   value: 'NGN ₦' },
  { label: 'KES KSh', value: 'KES KSh' },
];

const PickerModal = ({
  visible, title, options, selected, onSelect, onClose,
}: {
  visible: boolean; title: string; options: OptionItem[];
  selected: string; onSelect: (v: string) => void; onClose: () => void;
}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={pickerStyles.bg}>
      <View style={pickerStyles.sheet}>
        <Text style={pickerStyles.title}>{title}</Text>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[pickerStyles.option, selected === opt.value && pickerStyles.optionActive]}
            onPress={() => { onSelect(opt.value); onClose(); }}
          >
            <Text style={[pickerStyles.optionText, selected === opt.value && pickerStyles.optionTextActive]}>
              {opt.label}
            </Text>
            {selected === opt.value && <Text style={{ color: COLORS.primary }}>✓</Text>}
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={pickerStyles.cancelBtn} onPress={onClose}>
          <Text style={pickerStyles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

type Props = {
  onBack: () => void;
  editJob?: JobPost | null;
};

export const PostJobScreen = ({ onBack, editJob: editingJob }: Props) => {
  const [isLoading, setIsLoading]         = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [activePlanTab, setActivePlanTab] = useState('basic');
  const [picker, setPicker]               = useState<string | null>(null);

  // Employer Info
  const [employerName, setEmployerName]   = useState('');
  const [employerType, setEmployerType]   = useState('Hospital');
  const [contactEmail, setContactEmail]   = useState('');
  const [contactPhone, setContactPhone]   = useState('');
  const [additionalPhones, setAdditionalPhones] = useState<string[]>([]);
  const [newPhone, setNewPhone]           = useState('');

  // Job Details
  const [role, setRole]                   = useState('');
  const [description, setDescription]     = useState('');
  const [skillInput, setSkillInput]       = useState('');
  const [skills, setSkills]               = useState<string[]>([]);
  const [experienceLevel, setExpLevel]    = useState('Mid-level');
  const [jobType, setJobType]             = useState('Full-time');
  const [isUrgent, setIsUrgent]           = useState(false);
  const [closingDate, setClosingDate]     = useState('');

  // Location
  const [country, setCountry]             = useState('');
  const [state, setState]                 = useState('');
  const [district, setDistrict]           = useState('');
  const [area, setArea]                   = useState('');

  // Salary
  const [salaryValue, setSalaryValue]     = useState('');
  const [salaryPeriod, setSalaryPeriod]   = useState('Per Month');
  const [currency, setCurrency]           = useState('INR ₹');

  useEffect(() => {
    if (editingJob) {
      setEmployerName(editingJob.employerName);
      setEmployerType(editingJob.employerType);
      setContactEmail((editingJob as any).contactEmail ?? '');
      setContactPhone((editingJob as any).contactPhone ?? '');
      setAdditionalPhones((editingJob as any).additionalPhones ?? []);
      setRole(editingJob.role);
      setDescription(editingJob.description);
      setSkills(editingJob.skills);
      setExpLevel(editingJob.experienceLevel);
      setJobType(editingJob.jobType);
      setIsUrgent(editingJob.isUrgent);
      setCountry(editingJob.country);
      setState(editingJob.state);
      setDistrict(editingJob.district);
      setArea(editingJob.area);
      setSalaryValue(editingJob.salaryValue);
      setSalaryPeriod(editingJob.salaryPeriod);
      setCurrency(editingJob.currency);
      setClosingDate(editingJob.closingDate);
    }
  }, [editingJob]);

  // Skills
  const addSkill = () => {
    const s = skillInput.trim();
    if (!s) return;
    if (skills.includes(s)) return Alert.alert("Duplicate", "Skill already added.");
    setSkills([...skills, s]);
    setSkillInput('');
  };
  const removeSkill = (skill: string) => setSkills(skills.filter((s) => s !== skill));

  // Additional phones
  const addPhone = () => {
    const p = newPhone.trim();
    if (!p) return;
    if (additionalPhones.includes(p)) return Alert.alert("Duplicate", "Number already added.");
    setAdditionalPhones([...additionalPhones, p]);
    setNewPhone('');
  };
  const removePhone = (phone: string) =>
    setAdditionalPhones(additionalPhones.filter((p) => p !== phone));

  // Validate → show plan modal (new job) or save (edit)
  const handlePost = async () => {
    if (!employerName.trim())  return Alert.alert("Required", "Hospital / Clinic name is required.");
    if (!contactEmail.trim())  return Alert.alert("Required", "Contact email is required.");
    if (!contactPhone.trim())  return Alert.alert("Required", "Contact number is required.");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail.trim()))
      return Alert.alert("Invalid Email", "Please enter a valid email address.");

    const phoneRegex = /^[+\d\s\-()]{7,15}$/;
    if (!phoneRegex.test(contactPhone.trim()))
      return Alert.alert("Invalid Number", "Please enter a valid contact number.");

    if (!role.trim())          return Alert.alert("Required", "Job role is required.");
    if (!description.trim())   return Alert.alert("Required", "Job description is required.");
    if (!country.trim())       return Alert.alert("Required", "Country is required.");
    if (!salaryValue.trim())   return Alert.alert("Required", "Salary is required.");

    if ((editingJob as any)?.firestoreId) {
      await saveJob(null);
    } else {
      setShowPlanModal(true);
    }
  };

  // Firestore save
  const saveJob = async (plan: string | null) => {
    setIsLoading(true);
    setShowPlanModal(false);
    try {
      const user = auth.currentUser;

      if ((editingJob as any)?.firestoreId) {
        const jobRef = doc(db, 'jobs', (editingJob as any).firestoreId);
        await updateDoc(jobRef, {
          employerName, employerType,
          contactEmail, contactPhone, additionalPhones,
          role, description, skills,
          experienceLevel, jobType, isUrgent,
          country, state, district, area,
          salaryValue, salaryPeriod, currency, closingDate,
          updatedAt: serverTimestamp(),
        });
        Alert.alert(
          "✅ Edit Requested!",
          "Your edit has been sent to admin for approval.",
          [{ text: "OK", onPress: onBack }]
        );
      } else {
        await addDoc(collection(db, 'jobs'), {
          employerName,
          employerType,
          contactEmail,
          contactPhone,
          additionalPhones,
          role,
          title: role,
          company: employerName,
          description,
          skills,
          experienceLevel,
          jobType,
          isUrgent,
          country, state, district, area,
          location: `${district || area}, ${state}, ${country}`,
          salaryValue,
          salaryPeriod,
          currency,
          salary: `${currency} ${Number(salaryValue).toLocaleString('en-IN')} / ${salaryPeriod}`,
          closingDate,
          status: 'pending',
          selectedPlan: plan ?? 'basic',
          employerId: user?.uid ?? 'unknown',
          employerEmail: user?.email ?? 'unknown',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        Alert.alert(
          "✅ Submitted!",
          `"${role}" at ${employerName} submitted for admin review.\n\nYour job will be visible once approved.`,
          [{ text: "OK", onPress: onBack }]
        );
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const SectionLabel = ({ text }: { text: string }) => (
    <Text style={styles.sectionLabel}>{text}</Text>
  );

  const PickerButton = ({ label, value, onPress }: {
    label: string; value: string; onPress: () => void;
  }) => (
    <TouchableOpacity style={styles.pickerBtn} onPress={onPress}>
      <Text style={styles.pickerBtnText}>{label}</Text>
      <Text style={styles.pickerBtnValue}>{value} ▾</Text>
    </TouchableOpacity>
  );

  const isEditing  = !!editingJob;
  const activePlan = PLAN_LIST.find(p => p.key === activePlanTab) ?? PLAN_LIST[0];

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Job' : 'Post a Job'}</Text>
        <TouchableOpacity style={styles.postBtn} onPress={handlePost} disabled={isLoading}>
          {isLoading
            ? <ActivityIndicator color="#fff" size="small" />
            : <Text style={styles.postBtnText}>{isEditing ? 'Update' : 'Next →'}</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Pending notice */}
      {!isEditing && (
        <View style={styles.pendingNotice}>
          <Text style={styles.pendingNoticeText}>
            ⏳ Job will be reviewed by admin before going live
          </Text>
        </View>
      )}

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ── Employer Information ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏥 Employer Information</Text>

          <SectionLabel text="Hospital / Clinic Name *" />
          <TextInput
            placeholder="e.g. Bright Eyes Clinic"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={employerName}
            onChangeText={setEmployerName}
          />

          <SectionLabel text="Organisation Type *" />
          <PickerButton
            label="Type"
            value={EMPLOYER_TYPES.find(e => e.value === employerType)?.label ?? employerType}
            onPress={() => setPicker('employerType')}
          />

          <SectionLabel text="Contact Email *" />
          <TextInput
            placeholder="e.g. hr@brighteyesclinic.com"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={contactEmail}
            onChangeText={setContactEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <SectionLabel text="Primary Contact Number *" />
          <TextInput
            placeholder="e.g. +91 98765 43210"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={contactPhone}
            onChangeText={setContactPhone}
            keyboardType="phone-pad"
          />

          <SectionLabel text="Additional Contact Numbers (optional)" />
          <View style={styles.skillInputRow}>
            <TextInput
              placeholder="e.g. +91 91234 56789"
              placeholderTextColor="#94A3B8"
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              value={newPhone}
              onChangeText={setNewPhone}
              keyboardType="phone-pad"
              onSubmitEditing={addPhone}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addSkillBtn} onPress={addPhone}>
              <Text style={styles.addSkillText}>+ Add</Text>
            </TouchableOpacity>
          </View>
          {additionalPhones.length > 0 && (
            <View style={styles.skillsWrap}>
              {additionalPhones.map((phone) => (
                <TouchableOpacity
                  key={phone}
                  style={styles.phoneChip}
                  onPress={() => removePhone(phone)}
                >
                  <Text style={styles.phoneChipText}>📞 {phone} ✕</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          <Text style={styles.fieldHint}>Tap a number to remove it</Text>
        </View>

        {/* ── Job Details ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💼 Job Details</Text>

          <SectionLabel text="Job Role / Title *" />
          <TextInput
            placeholder="e.g. Senior Optometrist"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={role}
            onChangeText={setRole}
          />

          <SectionLabel text="Job Description *" />
          <TextInput
            placeholder="Responsibilities, requirements..."
            placeholderTextColor="#94A3B8"
            style={[styles.input, styles.textArea]}
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <SectionLabel text="Job Type *" />
          <PickerButton
            label="Type"
            value={JOB_TYPES.find(j => j.value === jobType)?.label ?? jobType}
            onPress={() => setPicker('jobType')}
          />

          <SectionLabel text="Experience Level *" />
          <PickerButton
            label="Level"
            value={EXP_LEVELS.find(e => e.value === experienceLevel)?.label ?? experienceLevel}
            onPress={() => setPicker('expLevel')}
          />

          {/* Urgent Toggle */}
          <TouchableOpacity
            style={[styles.urgentToggle, isUrgent && styles.urgentToggleActive]}
            onPress={() => setIsUrgent(!isUrgent)}
          >
            <Text style={styles.urgentToggleIcon}>🚨</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.urgentToggleText, isUrgent && { color: COLORS.danger }]}>
                Urgent Hiring
              </Text>
              <Text style={styles.urgentToggleSub}>
                {isUrgent ? 'Urgent badge will show on this job' : 'Tap to mark as urgent'}
              </Text>
            </View>
            <View style={[styles.toggle, isUrgent && styles.toggleOn]}>
              <View style={[styles.toggleThumb, isUrgent && styles.toggleThumbOn]} />
            </View>
          </TouchableOpacity>

          {/* Skills */}
          <SectionLabel text="Required Skills" />
          <View style={styles.skillInputRow}>
            <TextInput
              placeholder="e.g. OCT, Slit Lamp"
              placeholderTextColor="#94A3B8"
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              value={skillInput}
              onChangeText={setSkillInput}
              onSubmitEditing={addSkill}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addSkillBtn} onPress={addSkill}>
              <Text style={styles.addSkillText}>+ Add</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.skillsWrap}>
            {skills.map((s) => (
              <TouchableOpacity key={s} style={styles.skillChip} onPress={() => removeSkill(s)}>
                <Text style={styles.skillChipText}>{s} ✕</Text>
              </TouchableOpacity>
            ))}
          </View>

          <SectionLabel text="Application Closing Date" />
          <TextInput
            placeholder="e.g. 30 May 2026"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={closingDate}
            onChangeText={setClosingDate}
          />
        </View>

        {/* ── Location ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 Location</Text>
          <SectionLabel text="Country *" />
          <TextInput placeholder="e.g. India" placeholderTextColor="#94A3B8" style={styles.input} value={country} onChangeText={setCountry} />
          <SectionLabel text="State" />
          <TextInput placeholder="e.g. Tamil Nadu" placeholderTextColor="#94A3B8" style={styles.input} value={state} onChangeText={setState} />
          <SectionLabel text="District" />
          <TextInput placeholder="e.g. Chennai" placeholderTextColor="#94A3B8" style={styles.input} value={district} onChangeText={setDistrict} />
          <SectionLabel text="Area / Street" />
          <TextInput placeholder="e.g. Anna Nagar" placeholderTextColor="#94A3B8" style={styles.input} value={area} onChangeText={setArea} />
        </View>

        {/* ── Salary ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💰 Salary</Text>
          <View style={styles.salaryRow}>
            <View style={{ flex: 1 }}>
              <SectionLabel text="Currency" />
              <PickerButton label="₹" value={currency} onPress={() => setPicker('currency')} />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <SectionLabel text="Period" />
              <PickerButton label="Per" value={salaryPeriod} onPress={() => setPicker('salaryPeriod')} />
            </View>
          </View>
          <SectionLabel text="Amount *" />
          <TextInput
            placeholder="e.g. 35000"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            keyboardType="numeric"
            value={salaryValue}
            onChangeText={setSalaryValue}
          />
          {salaryValue ? (
            <Text style={styles.salaryPreview}>
              {currency} {Number(salaryValue).toLocaleString('en-IN')} / {salaryPeriod}
            </Text>
          ) : null}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Plan Selection Modal ── */}
      <Modal visible={showPlanModal} transparent animationType="slide">
        <View style={planStyles.overlay}>
          <View style={planStyles.sheet}>

            <View style={planStyles.modalHeader}>
              <Text style={planStyles.modalTitle}>📦 Select Your Plan</Text>
              <Text style={planStyles.modalSubtitle}>Choose how you want to recruit</Text>
            </View>

            <View style={planStyles.tabRow}>
              {PLAN_LIST.map((plan) => (
                <TouchableOpacity
                  key={plan.key}
                  style={[
                    planStyles.tab,
                    activePlanTab === plan.key && { backgroundColor: plan.color, borderColor: plan.color }
                  ]}
                  onPress={() => setActivePlanTab(plan.key)}
                >
                  <Text style={planStyles.tabIcon}>{plan.icon}</Text>
                  <Text style={[
                    planStyles.tabText,
                    activePlanTab === plan.key && { color: '#fff' }
                  ]}>
                    {plan.name.replace(' Plan', '')}
                  </Text>
                  {plan.badge && (
                    <Text style={planStyles.tabBadge}>Soon</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={[planStyles.planDetail, { borderColor: activePlan.color }]}>
              <View style={[planStyles.planDetailHeader, { backgroundColor: activePlan.color }]}>
                <Text style={planStyles.planDetailIcon}>{activePlan.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={planStyles.planDetailName}>{activePlan.name}</Text>
                  <Text style={planStyles.planDetailTagline}>{activePlan.tagline}</Text>
                </View>
                {activePlan.badge && (
                  <View style={planStyles.comingSoonBadge}>
                    <Text style={planStyles.comingSoonText}>{activePlan.badge}</Text>
                  </View>
                )}
              </View>
              <View style={planStyles.featureList}>
                {activePlan.features.map((f, i) => (
                  <Text key={i} style={planStyles.featureItem}>{f}</Text>
                ))}
              </View>
            </View>

            <View style={planStyles.actions}>
              <TouchableOpacity
                style={planStyles.cancelBtn}
                onPress={() => setShowPlanModal(false)}
              >
                <Text style={planStyles.cancelBtnText}>← Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[planStyles.confirmBtn, { backgroundColor: activePlan.color }]}
                onPress={() => saveJob(activePlanTab)}
                disabled={isLoading}
              >
                {isLoading
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={planStyles.confirmBtnText}>Confirm {activePlan.icon}</Text>
                }
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

      {/* Picker Modals */}
      <PickerModal visible={picker === 'employerType'} title="Organisation Type" options={EMPLOYER_TYPES} selected={employerType} onSelect={setEmployerType} onClose={() => setPicker(null)} />
      <PickerModal visible={picker === 'jobType'} title="Job Type" options={JOB_TYPES} selected={jobType} onSelect={setJobType} onClose={() => setPicker(null)} />
      <PickerModal visible={picker === 'expLevel'} title="Experience Level" options={EXP_LEVELS} selected={experienceLevel} onSelect={setExpLevel} onClose={() => setPicker(null)} />
      <PickerModal visible={picker === 'salaryPeriod'} title="Salary Period" options={SALARY_PERIODS} selected={salaryPeriod} onSelect={setSalaryPeriod} onClose={() => setPicker(null)} />
      <PickerModal visible={picker === 'currency'} title="Currency" options={CURRENCIES} selected={currency} onSelect={setCurrency} onClose={() => setPicker(null)} />
    </View>
  );
};

const planStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36 },
  modalHeader: { alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  modalSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.bg, gap: 2 },
  tabIcon: { fontSize: 18 },
  tabText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  tabBadge: { fontSize: 9, color: '#7C3AED', fontWeight: '600' },
  planDetail: { borderWidth: 2, borderRadius: 16, overflow: 'hidden', marginBottom: 16 },
  planDetailHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  planDetailIcon: { fontSize: 28 },
  planDetailName: { color: '#fff', fontSize: 15, fontWeight: '800' },
  planDetailTagline: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  comingSoonBadge: { marginLeft: 'auto', backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  comingSoonText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  featureList: { padding: 14, gap: 8 },
  featureItem: { fontSize: 13, color: COLORS.textPrimary, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, backgroundColor: COLORS.bg, paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  cancelBtnText: { color: COLORS.textSecondary, fontWeight: '700', fontSize: 14 },
  confirmBtn: { flex: 2, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 14, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { padding: 4 },
  backText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  postBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
  postBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  pendingNotice: { backgroundColor: '#FFF9C4', padding: 10, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F9A825' },
  pendingNoticeText: { color: '#F57F17', fontSize: 12, fontWeight: '600' },
  scroll: { flex: 1 },
  card: { backgroundColor: COLORS.white, margin: 16, marginBottom: 0, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 6, marginTop: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg, marginBottom: 4 },
  textArea: { height: 100, textAlignVertical: 'top' },
  pickerBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12, backgroundColor: COLORS.bg },
  pickerBtnText: { fontSize: 12, color: COLORS.textSecondary },
  pickerBtnValue: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  urgentToggle: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, marginTop: 12, gap: 10, backgroundColor: COLORS.bg },
  urgentToggleActive: { borderColor: COLORS.danger, backgroundColor: '#FFF5F5' },
  urgentToggleIcon: { fontSize: 20 },
  urgentToggleText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  urgentToggleSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  toggle: { width: 40, height: 22, borderRadius: 11, backgroundColor: '#CBD5E1', justifyContent: 'center', paddingHorizontal: 2 },
  toggleOn: { backgroundColor: COLORS.danger },
  toggleThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.white },
  toggleThumbOn: { alignSelf: 'flex-end' },
  skillInputRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  addSkillBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 10 },
  addSkillText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  skillChip: { backgroundColor: COLORS.lightGreen, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  skillChipText: { color: COLORS.primary, fontSize: 12, fontWeight: '600' },
  phoneChip: { backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#BFDBFE' },
  phoneChipText: { color: '#1D4ED8', fontSize: 12, fontWeight: '600' },
  fieldHint: { fontSize: 11, color: '#94A3B8', fontStyle: 'italic', marginTop: 2, marginBottom: 4 },
  salaryRow: { flexDirection: 'row' },
  salaryPreview: { fontSize: 14, fontWeight: '700', color: COLORS.primary, marginTop: 8, textAlign: 'center' },
});

const pickerStyles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16, textAlign: 'center' },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  optionActive: { backgroundColor: COLORS.lightGreen, borderRadius: 8, paddingHorizontal: 8 },
  optionText: { fontSize: 14, color: COLORS.textPrimary },
  optionTextActive: { color: COLORS.primary, fontWeight: '700' },
  cancelBtn: { marginTop: 12, padding: 14, alignItems: 'center', backgroundColor: COLORS.bg, borderRadius: 12 },
  cancelText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
});