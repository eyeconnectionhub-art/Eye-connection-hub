// // src/screens/Community/PostEventScreen.tsx

// import React, { useState } from 'react';
// import {
//   View, Text, StyleSheet, ScrollView,
//   TextInput, TouchableOpacity, Alert, Modal
// } from 'react-native';
// import { useCommunityStore, CommunityEvent, EventType, TicketType } from '../../store/useCommunityStore';

// const COLORS = {
//   primary: '#0F766E',
//   white: '#FFFFFF',
//   textPrimary: '#1E293B',
//   textSecondary: '#64748B',
//   border: '#E2E8F0',
//   lightGreen: '#E0F2F1',
//   danger: '#EF4444',
//   bg: '#F8FAFC',
//   amber: '#F59E0B',
// };

// type OptionItem = { label: string; value: string };

// const BANNER_COLORS = [
//   '#0F766E', '#1E293B', '#7C3AED', '#DC2626',
//   '#D97706', '#0369A1', '#BE185D', '#065F46',
// ];

// const CURRENCIES: OptionItem[] = [
//   { label: 'INR ₹', value: 'INR ₹' },
//   { label: 'USD $', value: 'USD $' },
//   { label: 'GHS ₵', value: 'GHS ₵' },
//   { label: 'NGN ₦', value: 'NGN ₦' },
// ];

// const PickerModal = ({
//   visible, title, options, selected, onSelect, onClose,
// }: {
//   visible: boolean;
//   title: string;
//   options: OptionItem[];
//   selected: string;
//   onSelect: (v: string) => void;
//   onClose: () => void;
// }) => (
//   <Modal visible={visible} transparent animationType="slide">
//     <View style={pickerStyles.bg}>
//       <View style={pickerStyles.sheet}>
//         <Text style={pickerStyles.title}>{title}</Text>
//         {options.map((opt) => (
//           <TouchableOpacity
//             key={opt.value}
//             style={[pickerStyles.option, selected === opt.value && pickerStyles.optionActive]}
//             onPress={() => { onSelect(opt.value); onClose(); }}
//           >
//             <Text style={[pickerStyles.optionText, selected === opt.value && pickerStyles.optionTextActive]}>
//               {opt.label}
//             </Text>
//             {selected === opt.value && <Text style={{ color: COLORS.primary }}>✓</Text>}
//           </TouchableOpacity>
//         ))}
//         <TouchableOpacity style={pickerStyles.cancelBtn} onPress={onClose}>
//           <Text style={pickerStyles.cancelText}>Cancel</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   </Modal>
// );

// type Props = { onBack: () => void };

// export const PostEventScreen = ({ onBack }: Props) => {
//   const { addEvent } = useCommunityStore();

//   const [title, setTitle]               = useState('');
//   const [description, setDescription]   = useState('');
//   const [eventType, setEventType]       = useState<EventType>('Webinar');
//   const [platform, setPlatform]         = useState('');
//   const [date, setDate]                 = useState('');
//   const [time, setTime]                 = useState('');
//   const [ticketType, setTicketType]     = useState<TicketType>('Free');
//   const [ticketPrice, setTicketPrice]   = useState('');
//   const [currency, setCurrency]         = useState('INR ₹');
//   const [maxAttendees, setMaxAttendees] = useState('');
//   const [bannerColor, setBannerColor]   = useState(BANNER_COLORS[0]);
//   const [picker, setPicker]             = useState<string | null>(null);

//   const handleSubmit = () => {
//     if (!title.trim())       return Alert.alert("Required", "Event title is required.");
//     if (!description.trim()) return Alert.alert("Required", "Event description is required.");
//     if (!platform.trim())    return Alert.alert("Required", eventType === 'Webinar' ? "Platform / Zoom link is required." : "Venue address is required.");
//     if (!date.trim())        return Alert.alert("Required", "Event date is required.");
//     if (!time.trim())        return Alert.alert("Required", "Event time is required.");
//     if (ticketType === 'Paid' && !ticketPrice.trim())
//       return Alert.alert("Required", "Ticket price is required for paid events.");

//     const newEvent: CommunityEvent = {
//       id: Date.now().toString(),
//       title,
//       description,
//       eventType,
//       platform,
//       date,
//       time,
//       ticketType,
//       ticketPrice: ticketType === 'Free' ? '0' : ticketPrice,
//       currency,
//       bannerColor,
//       postedBy: 'employer_001',
//       postedAt: new Date().toLocaleDateString('en-IN', {
//         day: 'numeric', month: 'short', year: 'numeric',
//       }),
//       status: 'Pending Review',
//       registeredUsers: [],
//       maxAttendees,
//     };

//     addEvent(newEvent);

//     Alert.alert(
//       "📋 Submitted for Review",
//       `"${title}" has been submitted.\n\nOur team will review and publish it within 24 hours.`,
//       [{ text: "Okay", onPress: onBack }]
//     );
//   };

//   const SectionLabel = ({ text }: { text: string }) => (
//     <Text style={styles.sectionLabel}>{text}</Text>
//   );

//   return (
//     <View style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={onBack}>
//           <Text style={styles.backText}>← Back</Text>
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Post Event</Text>
//         <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
//           <Text style={styles.submitBtnText}>Submit</Text>
//         </TouchableOpacity>
//       </View>

//       <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

//         {/* Event Info */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>📅 Event Information</Text>

//           <SectionLabel text="Event Title *" />
//           <TextInput
//             placeholder="e.g. Advanced Glaucoma Webinar 2026"
//             placeholderTextColor="#94A3B8"
//             style={styles.input}
//             value={title}
//             onChangeText={setTitle}
//           />

//           <SectionLabel text="Description *" />
//           <TextInput
//             placeholder="What will attendees learn? Who should attend?"
//             placeholderTextColor="#94A3B8"
//             style={[styles.input, styles.textArea]}
//             multiline
//             value={description}
//             onChangeText={setDescription}
//           />

//           {/* Event Type Toggle */}
//           <SectionLabel text="Event Type *" />
//           <View style={styles.toggleRow}>
//             {(['Webinar', 'On-site Conference'] as EventType[]).map((type) => (
//               <TouchableOpacity
//                 key={type}
//                 style={[styles.toggleOption, eventType === type && styles.toggleOptionActive]}
//                 onPress={() => setEventType(type)}
//               >
//                 <Text style={[styles.toggleOptionText, eventType === type && styles.toggleOptionTextActive]}>
//                   {type === 'Webinar' ? '💻 Webinar' : '🏛️ On-site Conference'}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>

//           <SectionLabel text={eventType === 'Webinar' ? 'Platform / Meeting Link *' : 'Venue Address *'} />
//           <TextInput
//             placeholder={eventType === 'Webinar' ? 'e.g. https://zoom.us/j/123456' : 'e.g. Korle-Bu Teaching Hospital, Accra'}
//             placeholderTextColor="#94A3B8"
//             style={styles.input}
//             value={platform}
//             onChangeText={setPlatform}
//             autoCapitalize="none"
//           />

//           <View style={styles.rowInputs}>
//             <View style={{ flex: 1 }}>
//               <SectionLabel text="Date *" />
//               <TextInput
//                 placeholder="e.g. 15 Jun 2026"
//                 placeholderTextColor="#94A3B8"
//                 style={styles.input}
//                 value={date}
//                 onChangeText={setDate}
//               />
//             </View>
//             <View style={{ width: 12 }} />
//             <View style={{ flex: 1 }}>
//               <SectionLabel text="Time *" />
//               <TextInput
//                 placeholder="e.g. 10:00 AM WAT"
//                 placeholderTextColor="#94A3B8"
//                 style={styles.input}
//                 value={time}
//                 onChangeText={setTime}
//               />
//             </View>
//           </View>

//           <SectionLabel text="Max Attendees (optional)" />
//           <TextInput
//             placeholder="e.g. 200"
//             placeholderTextColor="#94A3B8"
//             style={styles.input}
//             keyboardType="numeric"
//             value={maxAttendees}
//             onChangeText={setMaxAttendees}
//           />
//         </View>

//         {/* Ticket */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>🎟️ Ticket Details</Text>

//           <SectionLabel text="Ticket Type *" />
//           <View style={styles.toggleRow}>
//             {(['Free', 'Paid'] as TicketType[]).map((type) => (
//               <TouchableOpacity
//                 key={type}
//                 style={[styles.toggleOption, ticketType === type && styles.toggleOptionActive]}
//                 onPress={() => setTicketType(type)}
//               >
//                 <Text style={[styles.toggleOptionText, ticketType === type && styles.toggleOptionTextActive]}>
//                   {type === 'Free' ? '🆓 Free' : '💳 Paid'}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>

//           {ticketType === 'Paid' && (
//             <>
//               <SectionLabel text="Currency" />
//               <TouchableOpacity
//                 style={styles.pickerBtn}
//                 onPress={() => setPicker('currency')}
//               >
//                 <Text style={styles.pickerBtnText}>Currency</Text>
//                 <Text style={styles.pickerBtnValue}>{currency} ▾</Text>
//               </TouchableOpacity>

//               <SectionLabel text="Ticket Price *" />
//               <TextInput
//                 placeholder="e.g. 500"
//                 placeholderTextColor="#94A3B8"
//                 style={styles.input}
//                 keyboardType="numeric"
//                 value={ticketPrice}
//                 onChangeText={setTicketPrice}
//               />
//               {ticketPrice ? (
//                 <Text style={styles.pricePreview}>
//                   {currency} {Number(ticketPrice).toLocaleString('en-IN')} per ticket
//                 </Text>
//               ) : null}
//             </>
//           )}
//         </View>

//         {/* Banner Color */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>🎨 Banner Color</Text>
//           <Text style={styles.bannerNote}>Choose a color for your event banner</Text>
//           <View style={styles.colorRow}>
//             {BANNER_COLORS.map((color) => (
//               <TouchableOpacity
//                 key={color}
//                 style={[
//                   styles.colorDot,
//                   { backgroundColor: color },
//                   bannerColor === color && styles.colorDotSelected,
//                 ]}
//                 onPress={() => setBannerColor(color)}
//               >
//                 {bannerColor === color && <Text style={{ color: '#fff', fontSize: 14 }}>✓</Text>}
//               </TouchableOpacity>
//             ))}
//           </View>

//           {/* Preview */}
//           <View style={[styles.bannerPreview, { backgroundColor: bannerColor }]}>
//             <Text style={styles.bannerPreviewLabel}>
//               {eventType === 'Webinar' ? '💻 Webinar' : '🏛️ Conference'}
//             </Text>
//             <Text style={styles.bannerPreviewTitle} numberOfLines={2}>
//               {title || 'Your Event Title'}
//             </Text>
//             <Text style={styles.bannerPreviewDate}>
//               {date || 'Date'} • {time || 'Time'}
//             </Text>
//             <View style={styles.bannerPreviewBadge}>
//               <Text style={styles.bannerPreviewBadgeText}>
//                 {ticketType === 'Free' ? '🆓 Free' : `💳 ${currency} ${ticketPrice || '0'}`}
//               </Text>
//             </View>
//           </View>
//         </View>

//         <View style={{ height: 40 }} />
//       </ScrollView>

//       <PickerModal
//         visible={picker === 'currency'}
//         title="Currency"
//         options={CURRENCIES}
//         selected={currency}
//         onSelect={setCurrency}
//         onClose={() => setPicker(null)}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: COLORS.bg },
//   header: {
//     flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
//     paddingHorizontal: 16, paddingTop: 50, paddingBottom: 14,
//     backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
//   },
//   backText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
//   headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
//   submitBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
//   submitBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
//   scroll: { flex: 1 },
//   card: {
//     backgroundColor: COLORS.white, margin: 16, marginBottom: 0,
//     borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border,
//   },
//   cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
//   sectionLabel: {
//     fontSize: 12, fontWeight: '700', color: COLORS.textSecondary,
//     marginBottom: 6, marginTop: 14, textTransform: 'uppercase', letterSpacing: 0.5,
//   },
//   input: {
//     borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
//     padding: 12, fontSize: 14, color: COLORS.textPrimary,
//     backgroundColor: COLORS.bg, marginBottom: 2,
//   },
//   textArea: { height: 90, textAlignVertical: 'top' },
//   rowInputs: { flexDirection: 'row' },
//   toggleRow: { flexDirection: 'row', gap: 10 },
//   toggleOption: {
//     flex: 1, padding: 12, borderRadius: 10, borderWidth: 1,
//     borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.bg,
//   },
//   toggleOptionActive: { backgroundColor: COLORS.lightGreen, borderColor: COLORS.primary },
//   toggleOptionText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
//   toggleOptionTextActive: { color: COLORS.primary },
//   pickerBtn: {
//     flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
//     borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
//     padding: 12, backgroundColor: COLORS.bg,
//   },
//   pickerBtnText: { fontSize: 12, color: COLORS.textSecondary },
//   pickerBtnValue: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
//   pricePreview: { fontSize: 14, fontWeight: '700', color: COLORS.primary, textAlign: 'center', marginTop: 6 },
//   bannerNote: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 },
//   colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
//   colorDot: {
//     width: 40, height: 40, borderRadius: 20,
//     justifyContent: 'center', alignItems: 'center',
//   },
//   colorDotSelected: { borderWidth: 3, borderColor: '#fff', elevation: 4 },
//   bannerPreview: { borderRadius: 14, padding: 16, minHeight: 120, justifyContent: 'space-between' },
//   bannerPreviewLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
//   bannerPreviewTitle: { color: '#fff', fontSize: 17, fontWeight: '800', marginTop: 6 },
//   bannerPreviewDate: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 },
//   bannerPreviewBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 10 },
//   bannerPreviewBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
// });

// const pickerStyles = StyleSheet.create({
//   bg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
//   sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
//   title: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16, textAlign: 'center' },
//   option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
//   optionActive: { backgroundColor: COLORS.lightGreen, borderRadius: 8, paddingHorizontal: 8 },
//   optionText: { fontSize: 14, color: COLORS.textPrimary },
//   optionTextActive: { color: COLORS.primary, fontWeight: '700' },
//   cancelBtn: { marginTop: 12, padding: 14, alignItems: 'center', backgroundColor: COLORS.bg, borderRadius: 12 },
//   cancelText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
// });
// src/screens/Community/PostEventScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TextInput, TouchableOpacity, Alert, Modal
} from 'react-native';
import {
  useCommunityStore,
  CommunityEvent,
  EventType,
  TicketType,
} from '../../store/useCommunityStore';

const COLORS = {
  primary:       '#0F766E',
  white:         '#FFFFFF',
  textPrimary:   '#1E293B',
  textSecondary: '#64748B',
  border:        '#E2E8F0',
  lightGreen:    '#E0F2F1',
  danger:        '#EF4444',
  bg:            '#F8FAFC',
  amber:         '#F59E0B',
};

type OptionItem = { label: string; value: string };

const BANNER_COLORS = [
  '#0F766E', '#1E293B', '#7C3AED', '#DC2626',
  '#D97706', '#0369A1', '#BE185D', '#065F46',
];

const CURRENCIES: OptionItem[] = [
  { label: 'INR ₹',  value: 'INR ₹' },
  { label: 'USD $',  value: 'USD $' },
  { label: 'GHS ₵',  value: 'GHS ₵' },
  { label: 'NGN ₦',  value: 'NGN ₦' },
];

// ── Picker Modal ───────────────────────────────────────────────────────────
const PickerModal = ({
  visible, title, options, selected, onSelect, onClose,
}: {
  visible: boolean;
  title: string;
  options: OptionItem[];
  selected: string;
  onSelect: (v: string) => void;
  onClose: () => void;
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

// ── Props ──────────────────────────────────────────────────────────────────
type Props = {
  onBack: () => void;
  existingEvent?: CommunityEvent;                                          // Edit mode
  editEventFn?: (id: string, updated: Partial<CommunityEvent>) => void;  // Edit mode save
};

// ── Component ──────────────────────────────────────────────────────────────
export const PostEventScreen = ({ onBack, existingEvent, editEventFn }: Props) => {
  const { addEvent } = useCommunityStore();
  const isEditMode = !!existingEvent;

  const [title, setTitle]               = useState(existingEvent?.title ?? '');
  const [description, setDescription]   = useState(existingEvent?.description ?? '');
  const [eventType, setEventType]       = useState<EventType>(existingEvent?.eventType ?? 'Webinar');
  const [platform, setPlatform]         = useState(existingEvent?.platform ?? '');
  const [date, setDate]                 = useState(existingEvent?.date ?? '');
  const [time, setTime]                 = useState(existingEvent?.time ?? '');
  const [ticketType, setTicketType]     = useState<TicketType>(existingEvent?.ticketType ?? 'Free');
  const [ticketPrice, setTicketPrice]   = useState(existingEvent?.ticketPrice ?? '');
  const [currency, setCurrency]         = useState(existingEvent?.currency ?? 'INR ₹');
  const [maxAttendees, setMaxAttendees] = useState(existingEvent?.maxAttendees ?? '');
  const [bannerColor, setBannerColor]   = useState(existingEvent?.bannerColor ?? BANNER_COLORS[0]);
  const [picker, setPicker]             = useState<string | null>(null);

  const handleSubmit = () => {
    if (!title.trim())       return Alert.alert('Required', 'Event title is required.');
    if (!description.trim()) return Alert.alert('Required', 'Event description is required.');
    if (!platform.trim())    return Alert.alert('Required', eventType === 'Webinar' ? 'Platform / Zoom link is required.' : 'Venue address is required.');
    if (!date.trim())        return Alert.alert('Required', 'Event date is required.');
    if (!time.trim())        return Alert.alert('Required', 'Event time is required.');
    if (ticketType === 'Paid' && !ticketPrice.trim())
      return Alert.alert('Required', 'Ticket price is required for paid events.');

    if (isEditMode && existingEvent && editEventFn) {
      // ── Edit mode ──
      editEventFn(existingEvent.id, {
        title, description, eventType, platform, date, time,
        ticketType,
        ticketPrice: ticketType === 'Free' ? '0' : ticketPrice,
        currency, bannerColor, maxAttendees,
      });
      Alert.alert(
        '✅ Event Updated!',
        `"${title}" has been updated successfully.`,
        [{ text: 'OK', onPress: onBack }]
      );
    } else {
      // ── New event ──
      const newEvent: CommunityEvent = {
        id:            Date.now().toString(),
        title,
        description,
        eventType,
        platform,
        date,
        time,
        ticketType,
        ticketPrice:   ticketType === 'Free' ? '0' : ticketPrice,
        currency,
        bannerColor,
        postedBy:      'employer_001',
        postedAt:      new Date().toLocaleDateString('en-IN', {
          day: 'numeric', month: 'short', year: 'numeric',
        }),
        status:            'Pending Review',
        registeredUsers:   [],
        maxAttendees,
      };
      addEvent(newEvent);
      Alert.alert(
        '📋 Submitted for Review',
        `"${title}" has been submitted.\n\nOur team will review and publish it within 24 hours.`,
        [{ text: 'Okay', onPress: onBack }]
      );
    }
  };

  const SectionLabel = ({ text }: { text: string }) => (
    <Text style={styles.sectionLabel}>{text}</Text>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditMode ? '✏️ Edit Event' : 'Post Event'}
        </Text>
        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>{isEditMode ? 'Save' : 'Submit'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Event Info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📅 Event Information</Text>

          <SectionLabel text="Event Title *" />
          <TextInput
            placeholder="e.g. Advanced Glaucoma Webinar 2026"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />

          <SectionLabel text="Description *" />
          <TextInput
            placeholder="What will attendees learn? Who should attend?"
            placeholderTextColor="#94A3B8"
            style={[styles.input, styles.textArea]}
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <SectionLabel text="Event Type *" />
          <View style={styles.toggleRow}>
            {(['Webinar', 'On-site Conference'] as EventType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.toggleOption, eventType === type && styles.toggleOptionActive]}
                onPress={() => setEventType(type)}
              >
                <Text style={[styles.toggleOptionText, eventType === type && styles.toggleOptionTextActive]}>
                  {type === 'Webinar' ? '💻 Webinar' : '🏛️ On-site Conference'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <SectionLabel text={eventType === 'Webinar' ? 'Platform / Meeting Link *' : 'Venue Address *'} />
          <TextInput
            placeholder={eventType === 'Webinar' ? 'e.g. https://zoom.us/j/123456' : 'e.g. Korle-Bu Teaching Hospital, Accra'}
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={platform}
            onChangeText={setPlatform}
            autoCapitalize="none"
          />

          <View style={styles.rowInputs}>
            <View style={{ flex: 1 }}>
              <SectionLabel text="Date *" />
              <TextInput
                placeholder="e.g. 15 Jun 2026"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={date}
                onChangeText={setDate}
              />
            </View>
            <View style={{ width: 12 }} />
            <View style={{ flex: 1 }}>
              <SectionLabel text="Time *" />
              <TextInput
                placeholder="e.g. 10:00 AM WAT"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                value={time}
                onChangeText={setTime}
              />
            </View>
          </View>

          <SectionLabel text="Max Attendees (optional)" />
          <TextInput
            placeholder="e.g. 200"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            keyboardType="numeric"
            value={maxAttendees}
            onChangeText={setMaxAttendees}
          />
        </View>

        {/* Ticket */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎟️ Ticket Details</Text>

          <SectionLabel text="Ticket Type *" />
          <View style={styles.toggleRow}>
            {(['Free', 'Paid'] as TicketType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.toggleOption, ticketType === type && styles.toggleOptionActive]}
                onPress={() => setTicketType(type)}
              >
                <Text style={[styles.toggleOptionText, ticketType === type && styles.toggleOptionTextActive]}>
                  {type === 'Free' ? '🆓 Free' : '💳 Paid'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {ticketType === 'Paid' && (
            <>
              <SectionLabel text="Currency" />
              <TouchableOpacity
                style={styles.pickerBtn}
                onPress={() => setPicker('currency')}
              >
                <Text style={styles.pickerBtnText}>Currency</Text>
                <Text style={styles.pickerBtnValue}>{currency} ▾</Text>
              </TouchableOpacity>

              <SectionLabel text="Ticket Price *" />
              <TextInput
                placeholder="e.g. 500"
                placeholderTextColor="#94A3B8"
                style={styles.input}
                keyboardType="numeric"
                value={ticketPrice}
                onChangeText={setTicketPrice}
              />
              {ticketPrice ? (
                <Text style={styles.pricePreview}>
                  {currency} {Number(ticketPrice).toLocaleString('en-IN')} per ticket
                </Text>
              ) : null}
            </>
          )}
        </View>

        {/* Banner Color */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎨 Banner Color</Text>
          <Text style={styles.bannerNote}>Choose a color for your event banner</Text>
          <View style={styles.colorRow}>
            {BANNER_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorDot,
                  { backgroundColor: color },
                  bannerColor === color && styles.colorDotSelected,
                ]}
                onPress={() => setBannerColor(color)}
              >
                {bannerColor === color && <Text style={{ color: '#fff', fontSize: 14 }}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>

          {/* Live Preview */}
          <View style={[styles.bannerPreview, { backgroundColor: bannerColor }]}>
            <Text style={styles.bannerPreviewLabel}>
              {eventType === 'Webinar' ? '💻 Webinar' : '🏛️ Conference'}
            </Text>
            <Text style={styles.bannerPreviewTitle} numberOfLines={2}>
              {title || 'Your Event Title'}
            </Text>
            <Text style={styles.bannerPreviewDate}>
              {date || 'Date'} • {time || 'Time'}
            </Text>
            <View style={styles.bannerPreviewBadge}>
              <Text style={styles.bannerPreviewBadgeText}>
                {ticketType === 'Free' ? '🆓 Free' : `💳 ${currency} ${ticketPrice || '0'}`}
              </Text>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <PickerModal
        visible={picker === 'currency'}
        title="Currency"
        options={CURRENCIES}
        selected={currency}
        onSelect={setCurrency}
        onClose={() => setPicker(null)}
      />
    </View>
  );
};

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingTop: 50, paddingBottom: 14,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backText:      { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  headerTitle:   { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  submitBtn:     { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 20 },
  submitBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },

  scroll: { flex: 1 },
  card: {
    backgroundColor: COLORS.white, margin: 16, marginBottom: 0,
    borderRadius: 16, padding: 16, borderWidth: 1, borderColor: COLORS.border,
  },
  cardTitle:    { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  sectionLabel: {
    fontSize: 12, fontWeight: '700', color: COLORS.textSecondary,
    marginBottom: 6, marginTop: 14, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 10,
    padding: 12, fontSize: 14, color: COLORS.textPrimary,
    backgroundColor: COLORS.bg, marginBottom: 2,
  },
  textArea:   { height: 90, textAlignVertical: 'top' },
  rowInputs:  { flexDirection: 'row' },

  toggleRow:            { flexDirection: 'row', gap: 10 },
  toggleOption:         { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.bg },
  toggleOptionActive:   { backgroundColor: COLORS.lightGreen, borderColor: COLORS.primary },
  toggleOptionText:     { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  toggleOptionTextActive:{ color: COLORS.primary },

  pickerBtn:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 12, backgroundColor: COLORS.bg },
  pickerBtnText:  { fontSize: 12, color: COLORS.textSecondary },
  pickerBtnValue: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  pricePreview:   { fontSize: 14, fontWeight: '700', color: COLORS.primary, textAlign: 'center', marginTop: 6 },

  bannerNote:            { fontSize: 12, color: COLORS.textSecondary, marginBottom: 12 },
  colorRow:              { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  colorDot:              { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  colorDotSelected:      { borderWidth: 3, borderColor: '#fff', elevation: 4 },
  bannerPreview:         { borderRadius: 14, padding: 16, minHeight: 120, justifyContent: 'space-between' },
  bannerPreviewLabel:    { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  bannerPreviewTitle:    { color: '#fff', fontSize: 17, fontWeight: '800', marginTop: 6 },
  bannerPreviewDate:     { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 },
  bannerPreviewBadge:    { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginTop: 10 },
  bannerPreviewBadgeText:{ color: '#fff', fontSize: 12, fontWeight: '700' },
});

const pickerStyles = StyleSheet.create({
  bg:              { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet:           { backgroundColor: COLORS.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  title:           { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16, textAlign: 'center' },
  option:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  optionActive:    { backgroundColor: COLORS.lightGreen, borderRadius: 8, paddingHorizontal: 8 },
  optionText:      { fontSize: 14, color: COLORS.textPrimary },
  optionTextActive:{ color: COLORS.primary, fontWeight: '700' },
  cancelBtn:       { marginTop: 12, padding: 14, alignItems: 'center', backgroundColor: COLORS.bg, borderRadius: 12 },
  cancelText:      { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
});
