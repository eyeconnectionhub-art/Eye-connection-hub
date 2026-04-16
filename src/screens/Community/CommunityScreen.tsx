// // src/screens/Community/CommunityScreen.tsx

// import React, { useState } from 'react';
// import {
//   View, Text, StyleSheet, ScrollView,
//   TouchableOpacity, Alert, Modal
// } from 'react-native';
// import { useCommunityStore, CommunityEvent, AssociationGroup, Ticket } from '../../store/useCommunityStore';
// import { PostEventScreen } from './PostEventScreen';
// import { GroupChatScreen } from './GroupChatScreen';

// const COLORS = {
//   primary: '#0F766E',
//   white: '#FFFFFF',
//   textPrimary: '#1E293B',
//   textSecondary: '#64748B',
//   border: '#E2E8F0',
//   lightGreen: '#E0F2F1',
//   bg: '#F8FAFC',
//   danger: '#EF4444',
//   amber: '#F59E0B',
//   purple: '#7C3AED',
// };

// const CURRENT_USER_ID   = 'seeker_001';
// const CURRENT_USER_NAME = 'Optometrist';
// const IS_EMPLOYER       = false; // Toggle this per user role

// type Tab = 'Events' | 'Groups' | 'My Tickets';

// export const CommunityScreen = () => {
//   const { events, groups, myTickets, registerEvent, addTicket } = useCommunityStore();

//   const [activeTab, setActiveTab]           = useState<Tab>('Events');
//   const [showPostEvent, setShowPostEvent]   = useState(false);
//   const [selectedGroup, setSelectedGroup]   = useState<AssociationGroup | null>(null);
//   const [selectedEvent, setSelectedEvent]   = useState<CommunityEvent | null>(null);
//   const [ticketModal, setTicketModal]       = useState<Ticket | null>(null);

//   // Booking modal state
//   const [bookingEvent, setBookingEvent]     = useState<CommunityEvent | null>(null);
//   const [paymentDone, setPaymentDone]       = useState(false);

//   const alreadyRegistered = (eventId: string) =>
//     myTickets.some((t) => t.eventId === eventId);

//   // Generate QR code string (in real app use a QR library)
//   const generateQR = (ticketId: string) =>
//     `OPHTHO-${ticketId.slice(-6).toUpperCase()}`;

//   const handleBookEvent = (event: CommunityEvent) => {
//     if (alreadyRegistered(event.id)) {
//       const ticket = myTickets.find((t) => t.eventId === event.id);
//       if (ticket) setTicketModal(ticket);
//       return;
//     }
//     setBookingEvent(event);
//     setPaymentDone(false);
//   };

//   const handleConfirmBooking = () => {
//     if (!bookingEvent) return;

//     if (bookingEvent.ticketType === 'Paid' && !paymentDone) {
//       // Simulate payment
//       Alert.alert(
//         "Payment",
//         `Pay ${bookingEvent.currency} ${Number(bookingEvent.ticketPrice).toLocaleString('en-IN')} for this event?`,
//         [
//           { text: "Cancel", style: "cancel" },
//           {
//             text: "Pay Now",
//             onPress: () => {
//               setPaymentDone(true);
//               confirmTicket(bookingEvent);
//             },
//           },
//         ]
//       );
//       return;
//     }
//     confirmTicket(bookingEvent);
//   };

//   const confirmTicket = (event: CommunityEvent) => {
//     const ticketId = Date.now().toString();
//     const newTicket: Ticket = {
//       id: ticketId,
//       eventId: event.id,
//       eventTitle: event.title,
//       userId: CURRENT_USER_ID,
//       userName: CURRENT_USER_NAME,
//       date: event.date,
//       time: event.time,
//       platform: event.platform,
//       ticketType: event.ticketType,
//       amountPaid: event.ticketType === 'Free' ? 'Free' : `${event.currency} ${Number(event.ticketPrice).toLocaleString('en-IN')}`,
//       bookedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
//       qrCode: generateQR(ticketId),
//     };
//     registerEvent(event.id, CURRENT_USER_ID);
//     addTicket(newTicket);
//     setBookingEvent(null);
//     setPaymentDone(false);

//     Alert.alert(
//       "🎉 Registration Confirmed!",
//       `You are registered for "${event.title}".\n\nYour ticket has been saved. Check "My Tickets" tab.`,
//       [{ text: "View Ticket", onPress: () => { setActiveTab('My Tickets'); setTicketModal(newTicket); } },
//        { text: "OK" }]
//     );
//   };

//   // Show sub-screens
//   if (showPostEvent) {
//     return <PostEventScreen onBack={() => setShowPostEvent(false)} />;
//   }

//   if (selectedGroup) {
//     return <GroupChatScreen group={selectedGroup} onBack={() => setSelectedGroup(null)} />;
//   }

//   return (
//     <View style={styles.container}>

//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.headerTitle}>Community</Text>
//           <Text style={styles.headerSub}>Events, Groups & Networking</Text>
//         </View>
//         {IS_EMPLOYER && (
//           <TouchableOpacity style={styles.postEventBtn} onPress={() => setShowPostEvent(true)}>
//             <Text style={styles.postEventBtnText}>+ Post Event</Text>
//           </TouchableOpacity>
//         )}
//         {!IS_EMPLOYER && (
//           <TouchableOpacity style={styles.postEventBtn} onPress={() => setShowPostEvent(true)}>
//             <Text style={styles.postEventBtnText}>+ Post Event</Text>
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* Tabs */}
//       <View style={styles.tabBar}>
//         {(['Events', 'Groups', 'My Tickets'] as Tab[]).map((tab) => (
//           <TouchableOpacity
//             key={tab}
//             style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
//             onPress={() => setActiveTab(tab)}
//           >
//             <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>
//               {tab === 'My Tickets' ? `🎟️ ${tab}` : tab}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </View>

//       <ScrollView showsVerticalScrollIndicator={false}>

//         {/* ── EVENTS TAB ── */}
//         {activeTab === 'Events' && (
//           <View style={styles.tabContent}>
//             {events.length === 0 && (
//               <View style={styles.emptyState}>
//                 <Text style={styles.emptyIcon}>📅</Text>
//                 <Text style={styles.emptyTitle}>No Events Yet</Text>
//                 <Text style={styles.emptyText}>
//                   Be the first to post an event for the optometry community.
//                 </Text>
//                 <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowPostEvent(true)}>
//                   <Text style={styles.emptyBtnText}>+ Post an Event</Text>
//                 </TouchableOpacity>
//               </View>
//             )}

//             {events.map((event) => {
//               const registered = alreadyRegistered(event.id);
//               return (
//                 <View key={event.id} style={styles.eventCard}>
//                   {/* Banner */}
//                   <View style={[styles.eventBanner, { backgroundColor: event.bannerColor }]}>
//                     <View style={styles.eventBannerTop}>
//                       <View style={styles.eventTypeBadge}>
//                         <Text style={styles.eventTypeBadgeText}>
//                           {event.eventType === 'Webinar' ? '💻 Webinar' : '🏛️ Conference'}
//                         </Text>
//                       </View>
//                       {event.status === 'Pending Review' && (
//                         <View style={styles.pendingBadge}>
//                           <Text style={styles.pendingBadgeText}>Pending Review</Text>
//                         </View>
//                       )}
//                     </View>
//                     <Text style={styles.eventBannerTitle} numberOfLines={2}>{event.title}</Text>
//                     <Text style={styles.eventBannerDate}>📅 {event.date} • {event.time}</Text>
//                   </View>

//                   {/* Details */}
//                   <View style={styles.eventBody}>
//                     <Text style={styles.eventDescription} numberOfLines={3}>{event.description}</Text>

//                     <View style={styles.eventMeta}>
//                       <Text style={styles.eventMetaItem}>
//                         {event.eventType === 'Webinar' ? '🔗' : '📍'} {event.platform}
//                       </Text>
//                       {event.maxAttendees ? (
//                         <Text style={styles.eventMetaItem}>
//                           👥 {event.registeredUsers.length}/{event.maxAttendees} registered
//                         </Text>
//                       ) : (
//                         <Text style={styles.eventMetaItem}>
//                           👥 {event.registeredUsers.length} registered
//                         </Text>
//                       )}
//                     </View>

//                     <View style={styles.eventFooter}>
//                       <View style={[
//                         styles.ticketBadge,
//                         { backgroundColor: event.ticketType === 'Free' ? COLORS.lightGreen : '#FEF3C7' }
//                       ]}>
//                         <Text style={[
//                           styles.ticketBadgeText,
//                           { color: event.ticketType === 'Free' ? COLORS.primary : '#D97706' }
//                         ]}>
//                           {event.ticketType === 'Free'
//                             ? '🆓 Free'
//                             : `💳 ${event.currency} ${Number(event.ticketPrice).toLocaleString('en-IN')}`
//                           }
//                         </Text>
//                       </View>

//                       <TouchableOpacity
//                         style={[styles.registerBtn, registered && styles.registeredBtn]}
//                         onPress={() => handleBookEvent(event)}
//                         disabled={event.status === 'Pending Review'}
//                       >
//                         <Text style={[styles.registerBtnText, registered && styles.registeredBtnText]}>
//                           {event.status === 'Pending Review'
//                             ? '⏳ Pending'
//                             : registered
//                             ? '🎟️ View Ticket'
//                             : 'Register'}
//                         </Text>
//                       </TouchableOpacity>
//                     </View>
//                   </View>
//                 </View>
//               );
//             })}
//           </View>
//         )}

//         {/* ── GROUPS TAB ── */}
//         {activeTab === 'Groups' && (
//           <View style={styles.tabContent}>
//             <Text style={styles.groupsNote}>
//               Join association groups based on your role. Private discussions for verified members.
//             </Text>
//             {groups.map((group) => {
//               const isMember = group.members.includes(CURRENT_USER_ID);
//               const lastMsg = group.messages[group.messages.length - 1];
//               return (
//                 <TouchableOpacity
//                   key={group.id}
//                   style={styles.groupCard}
//                   onPress={() => setSelectedGroup(group)}
//                 >
//                   <View style={styles.groupIconBox}>
//                     <Text style={styles.groupIcon}>
//                       {group.type === 'Optometrist'    ? '👁️' :
//                        group.type === 'Ophthalmologist' ? '🔬' :
//                        group.type === 'Clinic Staff'    ? '🏥' : '📊'}
//                     </Text>
//                   </View>
//                   <View style={styles.groupInfo}>
//                     <View style={styles.groupTitleRow}>
//                       <Text style={styles.groupName}>{group.name}</Text>
//                       {isMember && (
//                         <View style={styles.memberChip}>
//                           <Text style={styles.memberChipText}>Member</Text>
//                         </View>
//                       )}
//                     </View>
//                     <Text style={styles.groupDesc} numberOfLines={1}>{group.description}</Text>
//                     {lastMsg && (
//                       <Text style={styles.lastMsg} numberOfLines={1}>
//                         {lastMsg.authorName}: {lastMsg.text}
//                       </Text>
//                     )}
//                     <Text style={styles.groupMembers}>{group.members.length} members</Text>
//                   </View>
//                   <Text style={styles.groupArrow}>→</Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//         )}

//         {/* ── MY TICKETS TAB ── */}
//         {activeTab === 'My Tickets' && (
//           <View style={styles.tabContent}>
//             {myTickets.length === 0 && (
//               <View style={styles.emptyState}>
//                 <Text style={styles.emptyIcon}>🎟️</Text>
//                 <Text style={styles.emptyTitle}>No Tickets Yet</Text>
//                 <Text style={styles.emptyText}>
//                   Register for events to see your tickets here.
//                 </Text>
//                 <TouchableOpacity style={styles.emptyBtn} onPress={() => setActiveTab('Events')}>
//                   <Text style={styles.emptyBtnText}>Browse Events</Text>
//                 </TouchableOpacity>
//               </View>
//             )}
//             {myTickets.map((ticket) => (
//               <TouchableOpacity
//                 key={ticket.id}
//                 style={styles.ticketCard}
//                 onPress={() => setTicketModal(ticket)}
//               >
//                 <View style={styles.ticketHeader}>
//                   <Text style={styles.ticketTitle} numberOfLines={2}>{ticket.eventTitle}</Text>
//                   <View style={[
//                     styles.ticketTypeBadge,
//                     { backgroundColor: ticket.ticketType === 'Free' ? COLORS.lightGreen : '#FEF3C7' }
//                   ]}>
//                     <Text style={[
//                       styles.ticketTypeBadgeText,
//                       { color: ticket.ticketType === 'Free' ? COLORS.primary : '#D97706' }
//                     ]}>
//                       {ticket.ticketType === 'Free' ? 'Free' : ticket.amountPaid}
//                     </Text>
//                   </View>
//                 </View>
//                 <Text style={styles.ticketMeta}>📅 {ticket.date} • {ticket.time}</Text>
//                 <Text style={styles.ticketMeta} numberOfLines={1}>
//                   🔗 {ticket.platform}
//                 </Text>
//                 <View style={styles.ticketQRRow}>
//                   <View style={styles.ticketQRBox}>
//                     <Text style={styles.ticketQRText}>{ticket.qrCode}</Text>
//                   </View>
//                   <Text style={styles.ticketViewText}>Tap to view full ticket →</Text>
//                 </View>
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         <View style={{ height: 100 }} />
//       </ScrollView>

//       {/* ── Booking Modal ── */}
//       {bookingEvent && (
//         <View style={styles.modalOverlay}>
//           <View style={styles.bookingModal}>
//             <Text style={styles.bookingTitle}>{bookingEvent.title}</Text>
//             <Text style={styles.bookingMeta}>📅 {bookingEvent.date} • {bookingEvent.time}</Text>
//             <Text style={styles.bookingMeta}>
//               {bookingEvent.eventType === 'Webinar' ? '🔗' : '📍'} {bookingEvent.platform}
//             </Text>

//             <View style={styles.bookingDivider} />

//             <View style={styles.bookingSummaryRow}>
//               <Text style={styles.bookingSummaryLabel}>Ticket Type</Text>
//               <Text style={styles.bookingSummaryValue}>{bookingEvent.ticketType}</Text>
//             </View>
//             <View style={styles.bookingSummaryRow}>
//               <Text style={styles.bookingSummaryLabel}>Amount</Text>
//               <Text style={[styles.bookingSummaryValue, { color: COLORS.primary, fontWeight: '700' }]}>
//                 {bookingEvent.ticketType === 'Free'
//                   ? 'Free'
//                   : `${bookingEvent.currency} ${Number(bookingEvent.ticketPrice).toLocaleString('en-IN')}`}
//               </Text>
//             </View>

//             <View style={styles.bookingActions}>
//               <TouchableOpacity
//                 style={styles.cancelBookingBtn}
//                 onPress={() => setBookingEvent(null)}
//               >
//                 <Text style={styles.cancelBookingText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={styles.confirmBookingBtn}
//                 onPress={handleConfirmBooking}
//               >
//                 <Text style={styles.confirmBookingText}>
//                   {bookingEvent.ticketType === 'Free' ? 'Register Free' : 'Pay & Register'}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       )}

//       {/* ── Ticket View Modal ── */}
//       {ticketModal && (
//         <Modal visible animationType="slide">
//           <View style={styles.ticketFullScreen}>
//             <View style={styles.ticketFullHeader}>
//               <TouchableOpacity onPress={() => setTicketModal(null)}>
//                 <Text style={styles.backText}>← Close</Text>
//               </TouchableOpacity>
//               <Text style={styles.ticketFullHeaderTitle}>My Ticket</Text>
//               <View style={{ width: 60 }} />
//             </View>

//             <ScrollView contentContainerStyle={{ padding: 24, alignItems: 'center' }}>
//               {/* Ticket Card */}
//               <View style={styles.fullTicketCard}>
//                 <View style={styles.fullTicketTop}>
//                   <Text style={styles.fullTicketOrg}>OphthoHub</Text>
//                   <Text style={styles.fullTicketTitle}>{ticketModal.eventTitle}</Text>
//                   <Text style={styles.fullTicketMeta}>📅 {ticketModal.date}</Text>
//                   <Text style={styles.fullTicketMeta}>🕐 {ticketModal.time}</Text>
//                   <Text style={styles.fullTicketMeta} numberOfLines={2}>
//                     🔗 {ticketModal.platform}
//                   </Text>
//                 </View>

//                 <View style={styles.ticketPerf} />

//                 <View style={styles.fullTicketBottom}>
//                   {/* QR Code representation */}
//                   <View style={styles.qrBox}>
//                     <View style={styles.qrInner}>
//                       <Text style={styles.qrCodeText}>{ticketModal.qrCode}</Text>
//                       <Text style={styles.qrLabel}>Scan at entry</Text>
//                     </View>
//                   </View>

//                   <View style={styles.fullTicketDetails}>
//                     <View style={styles.fullTicketRow}>
//                       <Text style={styles.fullTicketLabel}>Attendee</Text>
//                       <Text style={styles.fullTicketValue}>{ticketModal.userName}</Text>
//                     </View>
//                     <View style={styles.fullTicketRow}>
//                       <Text style={styles.fullTicketLabel}>Ticket Type</Text>
//                       <Text style={styles.fullTicketValue}>{ticketModal.ticketType}</Text>
//                     </View>
//                     <View style={styles.fullTicketRow}>
//                       <Text style={styles.fullTicketLabel}>Amount</Text>
//                       <Text style={[styles.fullTicketValue, { color: COLORS.primary }]}>
//                         {ticketModal.amountPaid}
//                       </Text>
//                     </View>
//                     <View style={styles.fullTicketRow}>
//                       <Text style={styles.fullTicketLabel}>Booked On</Text>
//                       <Text style={styles.fullTicketValue}>{ticketModal.bookedAt}</Text>
//                     </View>
//                     <View style={styles.fullTicketRow}>
//                       <Text style={styles.fullTicketLabel}>Ticket ID</Text>
//                       <Text style={[styles.fullTicketValue, { fontFamily: 'monospace' }]}>
//                         {ticketModal.id.slice(-8).toUpperCase()}
//                       </Text>
//                     </View>
//                   </View>
//                 </View>
//               </View>

//               <Text style={styles.ticketNote}>
//                 Show this ticket at the event entrance or paste the link to join the webinar.
//               </Text>
//             </ScrollView>
//           </View>
//         </Modal>
//       )}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: COLORS.bg },
//   header: {
//     flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
//     padding: 16, paddingTop: 50, backgroundColor: COLORS.white,
//     borderBottomWidth: 1, borderBottomColor: COLORS.border,
//   },
//   headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
//   headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
//   postEventBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
//   postEventBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },

//   tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
//   tabBtn: { flex: 1, paddingVertical: 13, alignItems: 'center' },
//   tabBtnActive: { borderBottomWidth: 3, borderBottomColor: COLORS.primary },
//   tabBtnText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
//   tabBtnTextActive: { color: COLORS.primary, fontWeight: '700' },

//   tabContent: { padding: 16 },

//   // Events
//   eventCard: {
//     backgroundColor: COLORS.white, borderRadius: 16, marginBottom: 16,
//     overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, elevation: 2,
//   },
//   eventBanner: { padding: 16, minHeight: 120, justifyContent: 'space-between' },
//   eventBannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   eventTypeBadge: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
//   eventTypeBadgeText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
//   pendingBadge: { backgroundColor: COLORS.amber, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
//   pendingBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
//   eventBannerTitle: { color: COLORS.white, fontSize: 17, fontWeight: '800', marginTop: 8 },
//   eventBannerDate: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 6 },
//   eventBody: { padding: 14 },
//   eventDescription: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 10 },
//   eventMeta: { marginBottom: 12, gap: 4 },
//   eventMetaItem: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
//   eventFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
//   ticketBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },
//   ticketBadgeText: { fontSize: 12, fontWeight: '700' },
//   registerBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 9, borderRadius: 20 },
//   registeredBtn: { backgroundColor: COLORS.lightGreen },
//   registerBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
//   registeredBtnText: { color: COLORS.primary },

//   // Groups
//   groupsNote: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 16, lineHeight: 18 },
//   groupCard: {
//     backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12,
//     flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, elevation: 1,
//   },
//   groupIconBox: {
//     width: 48, height: 48, borderRadius: 14, backgroundColor: COLORS.lightGreen,
//     justifyContent: 'center', alignItems: 'center', marginRight: 12,
//   },
//   groupIcon: { fontSize: 22 },
//   groupInfo: { flex: 1 },
//   groupTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
//   groupName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
//   memberChip: { backgroundColor: COLORS.lightGreen, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
//   memberChipText: { fontSize: 10, color: COLORS.primary, fontWeight: '700' },
//   groupDesc: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
//   lastMsg: { fontSize: 11, color: '#94A3B8', fontStyle: 'italic', marginBottom: 2 },
//   groupMembers: { fontSize: 11, color: COLORS.textSecondary },
//   groupArrow: { fontSize: 18, color: COLORS.textSecondary, marginLeft: 8 },

//   // My Tickets list
//   ticketCard: {
//     backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12,
//     borderWidth: 1, borderColor: COLORS.border, elevation: 1,
//   },
//   ticketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
//   ticketTitle: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
//   ticketTypeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
//   ticketTypeBadgeText: { fontSize: 11, fontWeight: '700' },
//   ticketMeta: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
//   ticketQRRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10 },
//   ticketQRBox: {
//     backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border,
//     borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
//   },
//   ticketQRText: { fontFamily: 'monospace', fontSize: 13, fontWeight: '700', color: COLORS.primary, letterSpacing: 2 },
//   ticketViewText: { fontSize: 12, color: COLORS.textSecondary },

//   // Booking Modal
//   modalOverlay: {
//     position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
//     backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end',
//   },
//   bookingModal: {
//     backgroundColor: COLORS.white, borderTopLeftRadius: 24,
//     borderTopRightRadius: 24, padding: 24, paddingBottom: 40,
//   },
//   bookingTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
//   bookingMeta: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
//   bookingDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
//   bookingSummaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
//   bookingSummaryLabel: { fontSize: 13, color: COLORS.textSecondary },
//   bookingSummaryValue: { fontSize: 13, color: COLORS.textPrimary },
//   bookingActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
//   cancelBookingBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
//   cancelBookingText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '600' },
//   confirmBookingBtn: { flex: 2, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
//   confirmBookingText: { fontSize: 14, color: COLORS.white, fontWeight: '700' },

//   // Full Ticket Modal
//   ticketFullScreen: { flex: 1, backgroundColor: COLORS.bg },
//   ticketFullHeader: {
//     flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
//     padding: 16, paddingTop: 50, backgroundColor: COLORS.white,
//     borderBottomWidth: 1, borderBottomColor: COLORS.border,
//   },
//   backText: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
//   ticketFullHeaderTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
//   fullTicketCard: {
//     width: '100%', backgroundColor: COLORS.white, borderRadius: 20,
//     overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, elevation: 4,
//   },
//   fullTicketTop: {
//     backgroundColor: COLORS.primary, padding: 24,
//   },
//   fullTicketOrg: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
//   fullTicketTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white, marginBottom: 12 },
//   fullTicketMeta: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 4 },
//   ticketPerf: {
//     height: 2,
//     borderStyle: 'dashed',
//     borderWidth: 1,
//     borderColor: COLORS.border,
//   },
//   fullTicketBottom: { padding: 20, flexDirection: 'row', gap: 16, alignItems: 'center' },
//   qrBox: {
//     width: 90, height: 90, borderRadius: 12, backgroundColor: COLORS.bg,
//     borderWidth: 2, borderColor: COLORS.primary,
//     justifyContent: 'center', alignItems: 'center',
//   },
//   qrInner: { alignItems: 'center' },
//   qrCodeText: { fontSize: 11, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },
//   qrLabel: { fontSize: 9, color: COLORS.textSecondary, marginTop: 4 },
//   fullTicketDetails: { flex: 1 },
//   fullTicketRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
//   fullTicketLabel: { fontSize: 11, color: COLORS.textSecondary },
//   fullTicketValue: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
//   ticketNote: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginTop: 20, lineHeight: 18 },

//   // Empty state
//   emptyState: { alignItems: 'center', paddingVertical: 60 },
//   emptyIcon: { fontSize: 48, marginBottom: 12 },
//   emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
//   emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: 20, paddingHorizontal: 20 },
//   emptyBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
//   emptyBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
// });
// src/screens/Community/CommunityScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, Modal
} from 'react-native';
import {
  useCommunityStore,
  CommunityEvent,
  AssociationGroup,
  Ticket,
} from '../../store/useCommunityStore';
import { PostEventScreen } from './PostEventScreen';
import { GroupChatScreen } from './GroupChatScreen';

const COLORS = {
  primary:       '#0F766E',
  white:         '#FFFFFF',
  textPrimary:   '#1E293B',
  textSecondary: '#64748B',
  border:        '#E2E8F0',
  lightGreen:    '#E0F2F1',
  bg:            '#F8FAFC',
  danger:        '#EF4444',
  amber:         '#F59E0B',
  purple:        '#7C3AED',
};

const CURRENT_USER_ID   = 'seeker_001';
const CURRENT_USER_NAME = 'Optometrist';
const POSTER_ID         = 'employer_001'; // Who posted events

type Tab = 'Events' | 'Groups' | 'My Tickets';

export const CommunityScreen = () => {
  const {
    events, groups, myTickets,
    registerEvent, addTicket,
    editEvent, deleteEvent, purgeExpired,
  } = useCommunityStore();

  const [activeTab, setActiveTab]         = useState<Tab>('Events');
  const [showPostEvent, setShowPostEvent] = useState(false);
  const [editingEvent, setEditingEvent]   = useState<CommunityEvent | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<AssociationGroup | null>(null);
  const [ticketModal, setTicketModal]     = useState<Ticket | null>(null);
  const [bookingEvent, setBookingEvent]   = useState<CommunityEvent | null>(null);

  // ── Auto-purge expired events on screen load ──────────────────────────
  useEffect(() => {
    purgeExpired();
  }, []);

  const alreadyRegistered = (eventId: string) =>
    myTickets.some((t) => t.eventId === eventId);

  const generateQR = (ticketId: string) =>
    `OPHTHO-${ticketId.slice(-6).toUpperCase()}`;

  // ── Event: 3-dot options (edit / delete) ─────────────────────────────
  const handleEventOptions = (event: CommunityEvent) => {
    Alert.alert(event.title, 'Manage this event', [
      {
        text: '✏️ Edit',
        onPress: () => setEditingEvent(event),
      },
      {
        text: '🗑️ Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert(
            'Delete Event?',
            'This will permanently remove the event and all registrations.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => deleteEvent(event.id),
              },
            ]
          );
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  // ── Book / view ticket ────────────────────────────────────────────────
  const handleBookEvent = (event: CommunityEvent) => {
    if (alreadyRegistered(event.id)) {
      const ticket = myTickets.find((t) => t.eventId === event.id);
      if (ticket) setTicketModal(ticket);
      return;
    }
    setBookingEvent(event);
  };

  const handleConfirmBooking = () => {
    if (!bookingEvent) return;

    if (bookingEvent.ticketType === 'Paid') {
      Alert.alert(
        'Payment',
        `Pay ${bookingEvent.currency} ${Number(bookingEvent.ticketPrice).toLocaleString('en-IN')} for this event?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Pay Now',
            onPress: () => confirmTicket(bookingEvent),
          },
        ]
      );
      return;
    }
    confirmTicket(bookingEvent);
  };

  const confirmTicket = (event: CommunityEvent) => {
    const ticketId = Date.now().toString();
    const newTicket: Ticket = {
      id:          ticketId,
      eventId:     event.id,
      eventTitle:  event.title,
      userId:      CURRENT_USER_ID,
      userName:    CURRENT_USER_NAME,
      date:        event.date,
      time:        event.time,
      platform:    event.platform,
      ticketType:  event.ticketType,
      amountPaid:  event.ticketType === 'Free'
        ? 'Free'
        : `${event.currency} ${Number(event.ticketPrice).toLocaleString('en-IN')}`,
      bookedAt:    new Date().toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
      }),
      qrCode: generateQR(ticketId),
    };
    registerEvent(event.id, CURRENT_USER_ID);
    addTicket(newTicket);
    setBookingEvent(null);

    Alert.alert(
      '🎉 Registration Confirmed!',
      `You are registered for "${event.title}".\n\nYour ticket has been saved under "My Tickets".`,
      [
        {
          text: 'View Ticket',
          onPress: () => { setActiveTab('My Tickets'); setTicketModal(newTicket); },
        },
        { text: 'OK' },
      ]
    );
  };

  // ── Sub-screen: Post new event ────────────────────────────────────────
  if (showPostEvent) {
    return <PostEventScreen onBack={() => setShowPostEvent(false)} />;
  }

  // ── Sub-screen: Edit existing event ───────────────────────────────────
  if (editingEvent) {
    return (
      <PostEventScreen
        onBack={() => setEditingEvent(null)}
        existingEvent={editingEvent}
        editEventFn={editEvent}
      />
    );
  }

  // ── Sub-screen: Group chat ─────────────────────────────────────────────
  if (selectedGroup) {
    return <GroupChatScreen group={selectedGroup} onBack={() => setSelectedGroup(null)} />;
  }

  // ── Main render ───────────────────────────────────────────────────────
  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Community</Text>
          <Text style={styles.headerSub}>Events, Groups & Networking</Text>
        </View>
        <TouchableOpacity style={styles.postEventBtn} onPress={() => setShowPostEvent(true)}>
          <Text style={styles.postEventBtnText}>+ Post Event</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {(['Events', 'Groups', 'My Tickets'] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>
              {tab === 'My Tickets' ? `🎟️ ${tab}` : tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── EVENTS TAB ── */}
        {activeTab === 'Events' && (
          <View style={styles.tabContent}>
            {events.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>📅</Text>
                <Text style={styles.emptyTitle}>No Events Yet</Text>
                <Text style={styles.emptyText}>
                  Be the first to post an event for the optometry community.
                </Text>
                <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowPostEvent(true)}>
                  <Text style={styles.emptyBtnText}>+ Post an Event</Text>
                </TouchableOpacity>
              </View>
            )}

            {events.map((event) => {
              const registered = alreadyRegistered(event.id);
              const isMyEvent  = event.postedBy === POSTER_ID;

              return (
                <View key={event.id} style={styles.eventCard}>
                  {/* Banner */}
                  <View style={[styles.eventBanner, { backgroundColor: event.bannerColor }]}>
                    <View style={styles.eventBannerTop}>
                      <View style={styles.eventTypeBadge}>
                        <Text style={styles.eventTypeBadgeText}>
                          {event.eventType === 'Webinar' ? '💻 Webinar' : '🏛️ Conference'}
                        </Text>
                      </View>
                      <View style={styles.bannerTopRight}>
                        {event.status === 'Pending Review' && (
                          <View style={styles.pendingBadge}>
                            <Text style={styles.pendingBadgeText}>⏳ Pending</Text>
                          </View>
                        )}
                        {/* 3-dot menu — only for poster */}
                        {isMyEvent && (
                          <TouchableOpacity
                            style={styles.eventThreeDot}
                            onPress={() => handleEventOptions(event)}
                          >
                            <Text style={styles.eventThreeDotText}>⋮</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                    <Text style={styles.eventBannerTitle} numberOfLines={2}>{event.title}</Text>
                    <Text style={styles.eventBannerDate}>📅 {event.date} • {event.time}</Text>
                  </View>

                  {/* Details */}
                  <View style={styles.eventBody}>
                    <Text style={styles.eventDescription} numberOfLines={3}>{event.description}</Text>

                    <View style={styles.eventMeta}>
                      <Text style={styles.eventMetaItem}>
                        {event.eventType === 'Webinar' ? '🔗' : '📍'} {event.platform}
                      </Text>
                      <Text style={styles.eventMetaItem}>
                        👥 {event.registeredUsers.length}
                        {event.maxAttendees ? `/${event.maxAttendees}` : ''} registered
                      </Text>
                    </View>

                    <View style={styles.eventFooter}>
                      <View style={[
                        styles.ticketBadge,
                        { backgroundColor: event.ticketType === 'Free' ? COLORS.lightGreen : '#FEF3C7' }
                      ]}>
                        <Text style={[
                          styles.ticketBadgeText,
                          { color: event.ticketType === 'Free' ? COLORS.primary : '#D97706' }
                        ]}>
                          {event.ticketType === 'Free'
                            ? '🆓 Free'
                            : `💳 ${event.currency} ${Number(event.ticketPrice).toLocaleString('en-IN')}`}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={[styles.registerBtn, registered && styles.registeredBtn]}
                        onPress={() => handleBookEvent(event)}
                        disabled={event.status === 'Pending Review'}
                      >
                        <Text style={[styles.registerBtnText, registered && styles.registeredBtnText]}>
                          {event.status === 'Pending Review'
                            ? '⏳ Pending'
                            : registered
                            ? '🎟️ View Ticket'
                            : 'Register'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ── GROUPS TAB ── */}
        {activeTab === 'Groups' && (
          <View style={styles.tabContent}>
            <Text style={styles.groupsNote}>
              Join association groups based on your role. Private discussions for verified members.
            </Text>
            {groups.map((group) => {
              const isMember = group.members.includes(CURRENT_USER_ID);
              const lastMsg  = group.messages[group.messages.length - 1];
              return (
                <TouchableOpacity
                  key={group.id}
                  style={styles.groupCard}
                  onPress={() => setSelectedGroup(group)}
                >
                  <View style={styles.groupIconBox}>
                    <Text style={styles.groupIcon}>
                      {group.type === 'Optometrist'     ? '👁️' :
                       group.type === 'Ophthalmologist'  ? '🔬' :
                       group.type === 'Clinic Staff'     ? '🏥' : '📊'}
                    </Text>
                  </View>
                  <View style={styles.groupInfo}>
                    <View style={styles.groupTitleRow}>
                      <Text style={styles.groupName}>{group.name}</Text>
                      {isMember && (
                        <View style={styles.memberChip}>
                          <Text style={styles.memberChipText}>Member</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.groupDesc} numberOfLines={1}>{group.description}</Text>
                    {lastMsg && (
                      <Text style={styles.lastMsg} numberOfLines={1}>
                        {lastMsg.authorName}: {lastMsg.text}
                      </Text>
                    )}
                    <Text style={styles.groupMembers}>{group.members.length} members</Text>
                  </View>
                  <Text style={styles.groupArrow}>→</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── MY TICKETS TAB ── */}
        {activeTab === 'My Tickets' && (
          <View style={styles.tabContent}>
            {myTickets.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>🎟️</Text>
                <Text style={styles.emptyTitle}>No Tickets Yet</Text>
                <Text style={styles.emptyText}>
                  Register for events to see your tickets here.
                </Text>
                <TouchableOpacity style={styles.emptyBtn} onPress={() => setActiveTab('Events')}>
                  <Text style={styles.emptyBtnText}>Browse Events</Text>
                </TouchableOpacity>
              </View>
            )}
            {myTickets.map((ticket) => (
              <TouchableOpacity
                key={ticket.id}
                style={styles.ticketCard}
                onPress={() => setTicketModal(ticket)}
              >
                <View style={styles.ticketHeader}>
                  <Text style={styles.ticketTitle} numberOfLines={2}>{ticket.eventTitle}</Text>
                  <View style={[
                    styles.ticketTypeBadge,
                    { backgroundColor: ticket.ticketType === 'Free' ? COLORS.lightGreen : '#FEF3C7' }
                  ]}>
                    <Text style={[
                      styles.ticketTypeBadgeText,
                      { color: ticket.ticketType === 'Free' ? COLORS.primary : '#D97706' }
                    ]}>
                      {ticket.ticketType === 'Free' ? 'Free' : ticket.amountPaid}
                    </Text>
                  </View>
                </View>
                <Text style={styles.ticketMeta}>📅 {ticket.date} • {ticket.time}</Text>
                <Text style={styles.ticketMeta} numberOfLines={1}>🔗 {ticket.platform}</Text>
                <View style={styles.ticketQRRow}>
                  <View style={styles.ticketQRBox}>
                    <Text style={styles.ticketQRText}>{ticket.qrCode}</Text>
                  </View>
                  <Text style={styles.ticketViewText}>Tap to view full ticket →</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Booking Modal ── */}
      {bookingEvent && (
        <View style={styles.modalOverlay}>
          <View style={styles.bookingModal}>
            <Text style={styles.bookingTitle}>{bookingEvent.title}</Text>
            <Text style={styles.bookingMeta}>📅 {bookingEvent.date} • {bookingEvent.time}</Text>
            <Text style={styles.bookingMeta}>
              {bookingEvent.eventType === 'Webinar' ? '🔗' : '📍'} {bookingEvent.platform}
            </Text>

            <View style={styles.bookingDivider} />

            <View style={styles.bookingSummaryRow}>
              <Text style={styles.bookingSummaryLabel}>Ticket Type</Text>
              <Text style={styles.bookingSummaryValue}>{bookingEvent.ticketType}</Text>
            </View>
            <View style={styles.bookingSummaryRow}>
              <Text style={styles.bookingSummaryLabel}>Amount</Text>
              <Text style={[styles.bookingSummaryValue, { color: COLORS.primary, fontWeight: '700' }]}>
                {bookingEvent.ticketType === 'Free'
                  ? 'Free'
                  : `${bookingEvent.currency} ${Number(bookingEvent.ticketPrice).toLocaleString('en-IN')}`}
              </Text>
            </View>

            <View style={styles.bookingActions}>
              <TouchableOpacity
                style={styles.cancelBookingBtn}
                onPress={() => setBookingEvent(null)}
              >
                <Text style={styles.cancelBookingText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBookingBtn}
                onPress={handleConfirmBooking}
              >
                <Text style={styles.confirmBookingText}>
                  {bookingEvent.ticketType === 'Free' ? 'Register Free' : 'Pay & Register'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* ── Full Ticket Modal ── */}
      {ticketModal && (
        <Modal visible animationType="slide">
          <View style={styles.ticketFullScreen}>
            <View style={styles.ticketFullHeader}>
              <TouchableOpacity onPress={() => setTicketModal(null)}>
                <Text style={styles.backText}>← Close</Text>
              </TouchableOpacity>
              <Text style={styles.ticketFullHeaderTitle}>My Ticket</Text>
              <View style={{ width: 60 }} />
            </View>

            <ScrollView contentContainerStyle={{ padding: 24, alignItems: 'center' }}>
              <View style={styles.fullTicketCard}>
                <View style={styles.fullTicketTop}>
                  <Text style={styles.fullTicketOrg}>OphthoHub</Text>
                  <Text style={styles.fullTicketTitle}>{ticketModal.eventTitle}</Text>
                  <Text style={styles.fullTicketMeta}>📅 {ticketModal.date}</Text>
                  <Text style={styles.fullTicketMeta}>🕐 {ticketModal.time}</Text>
                  <Text style={styles.fullTicketMeta} numberOfLines={2}>
                    🔗 {ticketModal.platform}
                  </Text>
                </View>

                <View style={styles.ticketPerf} />

                <View style={styles.fullTicketBottom}>
                  <View style={styles.qrBox}>
                    <View style={styles.qrInner}>
                      <Text style={styles.qrCodeText}>{ticketModal.qrCode}</Text>
                      <Text style={styles.qrLabel}>Scan at entry</Text>
                    </View>
                  </View>

                  <View style={styles.fullTicketDetails}>
                    <View style={styles.fullTicketRow}>
                      <Text style={styles.fullTicketLabel}>Attendee</Text>
                      <Text style={styles.fullTicketValue}>{ticketModal.userName}</Text>
                    </View>
                    <View style={styles.fullTicketRow}>
                      <Text style={styles.fullTicketLabel}>Ticket Type</Text>
                      <Text style={styles.fullTicketValue}>{ticketModal.ticketType}</Text>
                    </View>
                    <View style={styles.fullTicketRow}>
                      <Text style={styles.fullTicketLabel}>Amount</Text>
                      <Text style={[styles.fullTicketValue, { color: COLORS.primary }]}>
                        {ticketModal.amountPaid}
                      </Text>
                    </View>
                    <View style={styles.fullTicketRow}>
                      <Text style={styles.fullTicketLabel}>Booked On</Text>
                      <Text style={styles.fullTicketValue}>{ticketModal.bookedAt}</Text>
                    </View>
                    <View style={styles.fullTicketRow}>
                      <Text style={styles.fullTicketLabel}>Ticket ID</Text>
                      <Text style={[styles.fullTicketValue, { fontFamily: 'monospace' }]}>
                        {ticketModal.id.slice(-8).toUpperCase()}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <Text style={styles.ticketNote}>
                Show this ticket at the event entrance or paste the link to join the webinar.
              </Text>
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
};

// ── Styles ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, paddingTop: 50, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  headerTitle:      { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  headerSub:        { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  postEventBtn:     { backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  postEventBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },

  tabBar:           { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tabBtn:           { flex: 1, paddingVertical: 13, alignItems: 'center' },
  tabBtnActive:     { borderBottomWidth: 3, borderBottomColor: COLORS.primary },
  tabBtnText:       { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  tabBtnTextActive: { color: COLORS.primary, fontWeight: '700' },

  tabContent: { padding: 16 },

  // Events
  eventCard: {
    backgroundColor: COLORS.white, borderRadius: 16, marginBottom: 16,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, elevation: 2,
  },
  eventBanner:         { padding: 16, minHeight: 120, justifyContent: 'space-between' },
  eventBannerTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eventTypeBadge:      { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  eventTypeBadgeText:  { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  bannerTopRight:      { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pendingBadge:        { backgroundColor: COLORS.amber, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  pendingBadgeText:    { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  eventThreeDot:       { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, width: 28, height: 28, justifyContent: 'center', alignItems: 'center' },
  eventThreeDotText:   { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  eventBannerTitle:    { color: COLORS.white, fontSize: 17, fontWeight: '800', marginTop: 8 },
  eventBannerDate:     { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 6 },
  eventBody:           { padding: 14 },
  eventDescription:    { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 10 },
  eventMeta:           { marginBottom: 12, gap: 4 },
  eventMetaItem:       { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
  eventFooter:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketBadge:         { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },
  ticketBadgeText:     { fontSize: 12, fontWeight: '700' },
  registerBtn:         { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingVertical: 9, borderRadius: 20 },
  registeredBtn:       { backgroundColor: COLORS.lightGreen },
  registerBtnText:     { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  registeredBtnText:   { color: COLORS.primary },

  // Groups
  groupsNote:    { fontSize: 12, color: COLORS.textSecondary, marginBottom: 16, lineHeight: 18 },
  groupCard:     { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, elevation: 1 },
  groupIconBox:  { width: 48, height: 48, borderRadius: 14, backgroundColor: COLORS.lightGreen, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  groupIcon:     { fontSize: 22 },
  groupInfo:     { flex: 1 },
  groupTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 },
  groupName:     { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  memberChip:    { backgroundColor: COLORS.lightGreen, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  memberChipText:{ fontSize: 10, color: COLORS.primary, fontWeight: '700' },
  groupDesc:     { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
  lastMsg:       { fontSize: 11, color: '#94A3B8', fontStyle: 'italic', marginBottom: 2 },
  groupMembers:  { fontSize: 11, color: COLORS.textSecondary },
  groupArrow:    { fontSize: 18, color: COLORS.textSecondary, marginLeft: 8 },

  // My Tickets list
  ticketCard:         { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border, elevation: 1 },
  ticketHeader:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  ticketTitle:        { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  ticketTypeBadge:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  ticketTypeBadgeText:{ fontSize: 11, fontWeight: '700' },
  ticketMeta:         { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
  ticketQRRow:        { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10 },
  ticketQRBox:        { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  ticketQRText:       { fontFamily: 'monospace', fontSize: 13, fontWeight: '700', color: COLORS.primary, letterSpacing: 2 },
  ticketViewText:     { fontSize: 12, color: COLORS.textSecondary },

  // Booking Modal
  modalOverlay:        { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  bookingModal:        { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  bookingTitle:        { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
  bookingMeta:         { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  bookingDivider:      { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  bookingSummaryRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  bookingSummaryLabel: { fontSize: 13, color: COLORS.textSecondary },
  bookingSummaryValue: { fontSize: 13, color: COLORS.textPrimary },
  bookingActions:      { flexDirection: 'row', gap: 12, marginTop: 20 },
  cancelBookingBtn:    { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelBookingText:   { fontSize: 14, color: COLORS.textSecondary, fontWeight: '600' },
  confirmBookingBtn:   { flex: 2, padding: 14, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center' },
  confirmBookingText:  { fontSize: 14, color: COLORS.white, fontWeight: '700' },

  // Full Ticket Modal
  ticketFullScreen:      { flex: 1, backgroundColor: COLORS.bg },
  ticketFullHeader:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingTop: 50, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backText:              { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  ticketFullHeaderTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  fullTicketCard:        { width: '100%', backgroundColor: COLORS.white, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border, elevation: 4 },
  fullTicketTop:         { backgroundColor: COLORS.primary, padding: 24 },
  fullTicketOrg:         { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
  fullTicketTitle:       { fontSize: 18, fontWeight: '800', color: COLORS.white, marginBottom: 12 },
  fullTicketMeta:        { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 4 },
  ticketPerf:            { height: 2, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.border },
  fullTicketBottom:      { padding: 20, flexDirection: 'row', gap: 16, alignItems: 'center' },
  qrBox:                 { width: 90, height: 90, borderRadius: 12, backgroundColor: COLORS.bg, borderWidth: 2, borderColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  qrInner:               { alignItems: 'center' },
  qrCodeText:            { fontSize: 11, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },
  qrLabel:               { fontSize: 9, color: COLORS.textSecondary, marginTop: 4 },
  fullTicketDetails:     { flex: 1 },
  fullTicketRow:         { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  fullTicketLabel:       { fontSize: 11, color: COLORS.textSecondary },
  fullTicketValue:       { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  ticketNote:            { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginTop: 20, lineHeight: 18 },

  // Empty state
  emptyState:   { alignItems: 'center', paddingVertical: 60 },
  emptyIcon:    { fontSize: 48, marginBottom: 12 },
  emptyTitle:   { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
  emptyText:    { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20, marginBottom: 20, paddingHorizontal: 20 },
  emptyBtn:     { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20 },
  emptyBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});