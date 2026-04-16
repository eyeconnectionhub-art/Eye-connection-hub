import React, { useState } from 'react';
import {  
  View, Text, StyleSheet, ScrollView, TextInput,  
  TouchableOpacity, Image, Alert, Modal, Linking
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { SHADOWS } from '../../constants/theme';
import { useJobStore } from '../../store/useJobStore';
import { useUserStore, CertEntry, ResumeEntry } from '../../store/useUserStore';

export const ProfileScreen = () => {  
  const { appliedJobIds, notifications } = useJobStore();  
  
  const { 
    profile, updateProfile, setProfileImage,
    addPost, editPost, deletePost,
    addCert, deleteCert,
    addResumeFile, deleteResumeFile,
    addLanguage, removeLanguage,
  } = useUserStore();  
  
  const safePosts   = profile?.posts || [];
  const safeCerts   = profile?.certList || [];
  const safeResumes = profile?.resumeList || [];
  const safeSkills  = profile?.skills || [];
  const safeEdu     = profile?.educationList || [];
  const safeExp     = profile?.experienceList || [];
  const safeLanguages = profile?.languages || [];
  
  const [activeTab, setActiveTab] = useState('Posts');  
  const [connections, setConnections] = useState(0); 
  const [isSkillModalVisible, setSkillModalVisible] = useState(false);  
  const [newSkill, setNewSkill] = useState('');  
  const [isPostModalVisible, setPostModalVisible] = useState(false);  
  const [postText, setPostText] = useState('');  
  const [editingPostId, setEditingPostId] = useState<string | null>(null);  
  const [isBioModalVisible, setBioModalVisible] = useState(false);  
  const [isEducationModalVisible, setEducationModalVisible] = useState(false);  
  const [isExperienceModalVisible, setExperienceModalVisible] = useState(false);  
  const [isCertModalVisible, setCertModalVisible] = useState(false);  
  const [certDescription, setCertDescription] = useState('');  
  const [eduForm, setEduForm] = useState({ degree: '', institution: '', year: '' });  
  const [expForm, setExpForm] = useState({ title: '', clinic: '', duration: '' });

  // ✅ NEW states
  const [isAvailabilityModalVisible, setAvailabilityModalVisible] = useState(false);
  const [isLanguageModalVisible, setLanguageModalVisible]         = useState(false);
  const [newLanguage, setNewLanguage]                             = useState('');
  
  const pickImage = async () => {    
    let result = await ImagePicker.launchImageLibraryAsync({      
      mediaTypes: ImagePicker.MediaTypeOptions.Images,      
      allowsEditing: true, aspect: [1, 1], quality: 1,    
    });    
    if (!result.canceled && result.assets) {
      setProfileImage(result.assets[0].uri); 
    }
  };  
  
  const handleAddSkill = () => {    
    if (newSkill.trim()) {      
      updateProfile({ skills: [...safeSkills, newSkill.trim()] });      
      setNewSkill('');      
      setSkillModalVisible(false);    
    }  
  };  
  
  const handleRemoveSkill = (skill: string) => {    
    Alert.alert("Remove Skill", `Delete "${skill}"?`, [      
      { text: "No" },      
      { text: "Yes", style: "destructive", onPress: () =>          
        updateProfile({ skills: safeSkills.filter(s => s !== skill) })      
      }    
    ]);  
  };  
  
  const handleAddEducation = () => {    
    if (!eduForm.degree.trim() || !eduForm.institution.trim())      
      return Alert.alert("Required", "Degree and Institution required!");    
    updateProfile({ educationList: [...safeEdu, { id: Date.now().toString(), ...eduForm }] });    
    setEduForm({ degree: '', institution: '', year: '' });    
    setEducationModalVisible(false);  
  };  
  
  const handleRemoveEducation = (id: string) => {    
    Alert.alert("Remove", "Delete this education entry?", [      
      { text: "No" },      
      { text: "Yes", style: "destructive", onPress: () =>          
        updateProfile({ educationList: safeEdu.filter(e => e.id !== id) })      
      }    
    ]);  
  };  
  
  const handleAddExperience = () => {    
    if (!expForm.title.trim() || !expForm.clinic.trim())      
      return Alert.alert("Required", "Title and Clinic required!");    
    updateProfile({ experienceList: [...safeExp, { id: Date.now().toString(), ...expForm }] });    
    setExpForm({ title: '', clinic: '', duration: '' });    
    setExperienceModalVisible(false);  
  };  
  
  const handleRemoveExperience = (id: string) => {    
    Alert.alert("Remove", "Delete this experience entry?", [      
      { text: "No" },      
      { text: "Yes", style: "destructive", onPress: () =>          
        updateProfile({ experienceList: safeExp.filter(e => e.id !== id) })      
      }    
    ]);  
  };  
  
  const handleUploadResume = async () => {    
    try {      
      const result = await DocumentPicker.getDocumentAsync({        
        type: ['application/pdf', 'application/msword',          
               'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],        
        copyToCacheDirectory: true,      
      });      
      if (result.canceled) return;      
      const file = result.assets[0];      
      const sizeKB = file.size ? Math.round(file.size / 1024) : 0;      
      if (sizeKB / 1024 > 5) return Alert.alert("File Too Large", "Maximum 5MB allowed.");      
      addResumeFile({        
        id: Date.now().toString(), name: file.name, uri: file.uri,        
        size: sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`,        
        uploadedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),      
      });      
    } catch { Alert.alert("Error", "Could not upload resume."); }  
  };  
  
  const handleResumeOptions = (item: ResumeEntry) => {    
    Alert.alert(item.name, "Choose an action", [      
      { text: "View", onPress: async () => {
          try {
            const isAvailable = await Sharing.isAvailableAsync();
            if (isAvailable) { await Sharing.shareAsync(item.uri); }
            else { Linking.openURL(item.uri).catch(() => Alert.alert("Error", "Cannot open this file natively.")); }
          } catch { Alert.alert("Error", "Could not open file."); }
        } 
      },      
      { text: "Delete", style: "destructive", onPress: () => { deleteResumeFile(item.id); Alert.alert("Deleted", "Resume removed successfully."); } },      
      { text: "Cancel", style: "cancel" },    
    ]);  
  };  
  
  const handleUploadCert = async () => {    
    try {      
      const result = await DocumentPicker.getDocumentAsync({        
        type: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],        
        copyToCacheDirectory: true,      
      });      
      if (result.canceled) return;      
      const file = result.assets[0];      
      const sizeKB = file.size ? Math.round(file.size / 1024) : 0;      
      if (sizeKB / 1024 > 10) return Alert.alert("File Too Large", "Maximum 10MB allowed.");      
      addCert({        
        id: Date.now().toString(), name: file.name, uri: file.uri,        
        description: certDescription.trim(),        
        uploadedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),      
      });      
      setCertDescription('');      
      setCertModalVisible(false);    
    } catch { Alert.alert("Error", "Could not upload certificate."); }  
  };  
  
  const handleCertOptions = (item: CertEntry) => {    
    Alert.alert(item.name, item.description || "Choose an action", [      
      { text: "View", onPress: async () => {
          try {
            const isAvailable = await Sharing.isAvailableAsync();
            if (isAvailable) { await Sharing.shareAsync(item.uri); }
            else { Linking.openURL(item.uri).catch(() => Alert.alert("Error", "Cannot open this file natively.")); }
          } catch { Alert.alert("Error", "Could not open file."); }
        } 
      },      
      { text: "Delete", style: "destructive", onPress: () => { deleteCert(item.id); Alert.alert("Deleted", "Certificate removed successfully."); } },      
      { text: "Cancel", style: "cancel" },    
    ]);  
  };  
  
  const handleFinalPost = () => {    
    if (!postText.trim()) return Alert.alert("Wait", "Type something to post!");    
    if (editingPostId) {      
      editPost(editingPostId, postText);
      setEditingPostId(null);    
    } else {      
      addPost({ id: Date.now().toString(), text: postText, timestamp: 'Just now' });
    }    
    setPostText('');    
    setPostModalVisible(false);  
  };  
  
  const handlePostOptions = (item: { id: string; text: string }) => {    
    Alert.alert("Post Options", "", [      
      { text: "Edit", onPress: () => { setPostText(item.text); setEditingPostId(item.id); setPostModalVisible(true); } },      
      { text: "Delete", style: "destructive", onPress: () => deletePost(item.id) },      
      { text: "Cancel", style: "cancel" },    
    ]);  
  };  
  
  return (    
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">      
      <View style={styles.headerRow}>        
        <Text style={styles.headerTitle}>My Profile</Text>        
        <TouchableOpacity style={styles.saveBtn} onPress={() => Alert.alert("Success", "Profile Saved! ✅")}>          
          <Text style={styles.saveBtnText}>Save</Text>        
        </TouchableOpacity>      
      </View>      
      
      <View style={styles.profileTopCard}>        
        <View style={styles.coverBand} />        
        <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>          
          {profile?.profileImageUri            
            ? <Image source={{ uri: profile.profileImageUri }} style={styles.avatarImage} />            
            : <Text style={styles.avatarPlaceholder}>Add{'\n'}Photo</Text>          
          }        
        </TouchableOpacity>        
        <View style={styles.nameBlock}>          
          <TextInput placeholder="Full Name *" placeholderTextColor="#FDA4AF" style={styles.nameInput} value={profile?.name || ''} onChangeText={(t) => updateProfile({ name: t })} />          
          <TextInput placeholder="e.g. Pediatric Optometrist" placeholderTextColor="#94A3B8" style={styles.roleInput} value={profile?.role || ''} onChangeText={(t) => updateProfile({ role: t })} />        
        </View>        
        <View style={styles.infoRow}>          
          <Text style={styles.infoIcon}>📍</Text>          
          <TextInput placeholder="City, Country" placeholderTextColor="#94A3B8" style={styles.infoInput} value={profile?.city || ''} onChangeText={(t) => updateProfile({ city: t })} />        
        </View>        
        <View style={styles.infoRow}>          
          <Text style={styles.infoIcon}>🏥</Text>          
          <TextInput placeholder="Current Hospital / Clinic" placeholderTextColor="#94A3B8" style={styles.infoInput} value={profile?.hospital || ''} onChangeText={(t) => updateProfile({ hospital: t })} />        
        </View>        
        
        <View style={styles.contactDivider} />        
        <View style={styles.infoRow}>          
          <Text style={styles.infoIcon}>📧</Text>          
          <TextInput placeholder="Contact Email *" placeholderTextColor="#FDA4AF" style={styles.infoInput} value={profile?.contactEmail || ''} onChangeText={(t) => updateProfile({ contactEmail: t })} keyboardType="email-address" autoCapitalize="none" />          
          <Text style={styles.requiredStar}>*</Text>        
        </View>        
        <View style={styles.infoRow}>          
          <Text style={styles.infoIcon}>📞</Text>          
          <TextInput placeholder="Contact Number *" placeholderTextColor="#FDA4AF" style={styles.infoInput} value={profile?.contactPhone || ''} onChangeText={(t) => updateProfile({ contactPhone: t })} keyboardType="phone-pad" />          
          <Text style={styles.requiredStar}>*</Text>        
        </View>

        {/* ✅ NEW - Professional Details */}
        <View style={styles.contactDivider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📅</Text>
          <TextInput
            placeholder="Years of Experience (e.g. 5)"
            placeholderTextColor="#94A3B8"
            style={styles.infoInput}
            value={profile?.yearsOfExperience || ''}
            onChangeText={(t) => updateProfile({ yearsOfExperience: t })}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>🟢</Text>
          <TouchableOpacity style={[styles.infoInput, { paddingVertical: 2 }]} onPress={() => setAvailabilityModalVisible(true)}>
            <Text style={{ color: profile?.availability ? '#334155' : '#94A3B8', fontSize: 13 }}>
              {profile?.availability || 'Availability Status'}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>💰</Text>
          <TextInput
            placeholder="Expected Salary (e.g. 50000)"
            placeholderTextColor="#94A3B8"
            style={styles.infoInput}
            value={profile?.expectedSalary || ''}
            onChangeText={(t) => updateProfile({ expectedSalary: t })}
            keyboardType="numeric"
          />
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>🔗</Text>
          <TextInput
            placeholder="LinkedIn Profile URL"
            placeholderTextColor="#94A3B8"
            style={styles.infoInput}
            value={profile?.linkedinUrl || ''}
            onChangeText={(t) => updateProfile({ linkedinUrl: t })}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>🌐</Text>
          <TextInput
            placeholder="Portfolio / Website URL (optional)"
            placeholderTextColor="#94A3B8"
            style={styles.infoInput}
            value={profile?.portfolioUrl || ''}
            onChangeText={(t) => updateProfile({ portfolioUrl: t })}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>
        
        {(!profile?.name || !profile?.contactEmail || !profile?.contactPhone) && (          
          <View style={styles.incompleteWarning}>            
            <Text style={styles.incompleteText}>⚠️ Complete your profile to apply for jobs</Text>          
          </View>        
        )}      
      </View>      
      
      {/* About */}
      <View style={styles.linkedinSection}>        
        <View style={styles.sectionHeader}>          
          <Text style={styles.sectionTitle}>About</Text>          
          <TouchableOpacity onPress={() => setBioModalVisible(true)}><Text style={styles.editLink}>✏️ Edit</Text></TouchableOpacity>        
        </View>        
        {profile?.summary          
          ? <Text style={styles.bioText}>{profile.summary}</Text>          
          : <TouchableOpacity onPress={() => setBioModalVisible(true)}><Text style={styles.addHint}>+ Add a professional summary</Text></TouchableOpacity>        
        }      
      </View>      
      
      {/* Experience */}
      <View style={styles.linkedinSection}>        
        <View style={styles.sectionHeader}>          
          <Text style={styles.sectionTitle}>Experience</Text>          
          <TouchableOpacity onPress={() => setExperienceModalVisible(true)}><Text style={styles.editLink}>+ Add</Text></TouchableOpacity>        
        </View>        
        {safeExp.length === 0          
          ? <TouchableOpacity onPress={() => setExperienceModalVisible(true)}><Text style={styles.addHint}>+ Add work experience</Text></TouchableOpacity>          
          : safeExp.map((exp) => (              
              <TouchableOpacity key={exp.id} style={styles.entryRow} onLongPress={() => handleRemoveExperience(exp.id)}>                
                <View style={styles.entryDot} />                
                <View style={styles.entryContent}>                  
                  <Text style={styles.entryTitle}>{exp.title}</Text>                  
                  <Text style={styles.entrySubtitle}>{exp.clinic}</Text>                  
                  {exp.duration ? <Text style={styles.entryMeta}>{exp.duration}</Text> : null}                
                </View>              
              </TouchableOpacity>            
            ))        
        }      
      </View>      
      
      {/* Education */}
      <View style={styles.linkedinSection}>        
        <View style={styles.sectionHeader}>          
          <Text style={styles.sectionTitle}>Education</Text>          
          <TouchableOpacity onPress={() => setEducationModalVisible(true)}><Text style={styles.editLink}>+ Add</Text></TouchableOpacity>        
        </View>        
        {safeEdu.length === 0          
          ? <TouchableOpacity onPress={() => setEducationModalVisible(true)}><Text style={styles.addHint}>+ Add education</Text></TouchableOpacity>          
          : safeEdu.map((edu) => (              
              <TouchableOpacity key={edu.id} style={styles.entryRow} onLongPress={() => handleRemoveEducation(edu.id)}>                
                <View style={styles.entryDot} />                
                <View style={styles.entryContent}>                  
                  <Text style={styles.entryTitle}>{edu.degree}</Text>                  
                  <Text style={styles.entrySubtitle}>{edu.institution}</Text>                  
                  {edu.year ? <Text style={styles.entryMeta}>{edu.year}</Text> : null}                
                </View>              
              </TouchableOpacity>            
            ))        
        }      
      </View>      
      
      {/* Stats */}
      <View style={styles.statsRow}>        
        <TouchableOpacity style={styles.stat} onPress={() => setConnections(c => c + 1)}>          
          <Text style={styles.statNum}>{connections}</Text>          
          <Text style={styles.statLab}>Connections</Text>        
        </TouchableOpacity>        
        <View style={styles.stat}>          
          <Text style={styles.statNum}>{safePosts.length}</Text>          
          <Text style={styles.statLab}>Posts</Text>        
        </View>        
        <View style={styles.stat}>          
          <Text style={styles.statNum}>{(appliedJobIds || []).length}</Text>          
          <Text style={styles.statLab}>Applied</Text>        
        </View>      
      </View>      
      
      {/* Skills */}
      <View style={styles.linkedinSection}>        
        <View style={styles.sectionHeader}>          
          <Text style={styles.sectionTitle}>Skills & Expertise</Text>          
          <TouchableOpacity onPress={() => setSkillModalVisible(true)} style={styles.addSkillBtn}><Text style={styles.addSkillText}>+</Text></TouchableOpacity>        
        </View>        
        <View style={styles.skillContainer}>          
          {safeSkills.length === 0 && <Text style={styles.emptyHint}>Click + to add skills</Text>}          
          {safeSkills.map((skill, index) => (            
            <TouchableOpacity key={index} onLongPress={() => handleRemoveSkill(skill)} style={styles.skillChip}>              
              <Text style={styles.skillText}>{skill}</Text>            
            </TouchableOpacity>          
          ))}        
        </View>      
      </View>

      {/* ✅ NEW - Languages */}
      <View style={styles.linkedinSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Languages</Text>
          <TouchableOpacity onPress={() => setLanguageModalVisible(true)} style={styles.addSkillBtn}>
            <Text style={styles.addSkillText}>+</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.skillContainer}>
          {safeLanguages.length === 0 && <Text style={styles.emptyHint}>Click + to add languages</Text>}
          {safeLanguages.map((lang, index) => (
            <TouchableOpacity
              key={index}
              onLongPress={() => Alert.alert("Remove Language", `Delete "${lang}"?`, [
                { text: "No" },
                { text: "Yes", style: "destructive", onPress: () => removeLanguage(lang) }
              ])}
              style={[styles.skillChip, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
            >
              <Text style={[styles.skillText, { color: '#1D4ED8' }]}>🌐 {lang}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      
      {/* Tabs */}
      <View style={styles.tabHeader}>        
        {['Posts', 'Applied', 'Certs', 'Resume'].map((tab) => (          
          <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)} style={[styles.tabBtn, activeTab === tab && styles.activeTabBtn]}>            
            <Text style={[styles.tabBtnText, activeTab === tab && styles.activeTabBtnText]}>{tab}</Text>          
          </TouchableOpacity>        
        ))}      
      </View>      
      
      <View style={styles.tabContent}>        
        {activeTab === 'Posts' && (          
          <View>            
            <TouchableOpacity style={styles.createPostBtn} onPress={() => { setEditingPostId(null); setPostText(''); setPostModalVisible(true); }}>              
              <Text style={styles.createPostText}>+ Create New Post</Text>            
            </TouchableOpacity>            
            {safePosts.length === 0 && <Text style={styles.emptyHint}>No posts yet. Create your first post!</Text>}            
            {safePosts.map((item) => (              
              <View key={item.id} style={styles.postCard}>                
                <View style={styles.postHeader}>                  
                  <Text style={styles.postTime}>{item.timestamp}</Text>                  
                  <TouchableOpacity onPress={() => handlePostOptions(item)}><Text style={{ fontSize: 18, color: '#94A3B8' }}>⋮</Text></TouchableOpacity>                
                </View>                
                <Text style={styles.postText}>{item.text}</Text>              
              </View>            
            ))}          
          </View>        
        )}        
        
        {activeTab === 'Applied' && (          
          <View>            
            {(appliedJobIds || []).length === 0 && <Text style={styles.emptyHint}>No jobs applied yet. Go to Jobs tab to apply!</Text>}            
            {(notifications || []).map((notif: any) => (              
              <View key={notif.id} style={styles.appliedCard}>                
                <View style={styles.appliedIconBox}><Text style={{ fontSize: 20 }}>💼</Text></View>                
                <View style={styles.appliedInfo}>                  
                  <Text style={styles.appliedTitle}>{notif.jobTitle ?? 'Job'}</Text>                  
                  <Text style={styles.appliedCompany}>{notif.jobCompany ?? ''}</Text>                  
                  <Text style={styles.appliedDate}>Applied on {notif.createdAt}</Text>                
                </View>                
                <View style={styles.appliedBadge}><Text style={styles.appliedBadgeText}>Applied ✅</Text></View>              
              </View>            
            ))}          
          </View>        
        )}        
        
        {activeTab === 'Certs' && (          
          <View>            
            <TouchableOpacity style={styles.uploadBtn} onPress={() => setCertModalVisible(true)}><Text style={styles.uploadBtnText}>+ Upload Certificate</Text></TouchableOpacity>            
            <Text style={styles.formatHint}>Accepted: PDF, JPG, PNG — Max 10MB each</Text>            
            {safeCerts.length === 0 && <Text style={[styles.emptyHint, { marginTop: 16 }]}>No certificates uploaded yet.</Text>}            
            {safeCerts.map((cert) => (              
              <View key={cert.id} style={styles.fileCard}>                
                <View style={styles.fileIconBox}><Text style={styles.fileIconText}>📄</Text></View>                
                <View style={styles.fileInfo}>                  
                  <Text style={styles.fileName} numberOfLines={1}>{cert.name}</Text>                  
                  {cert.description ? <Text style={styles.fileDesc} numberOfLines={2}>{cert.description}</Text> : null}                  
                  <Text style={styles.fileMeta}>Uploaded {cert.uploadedAt}</Text>                
                </View>                
                <TouchableOpacity onPress={() => handleCertOptions(cert)} style={styles.fileMenu}><Text style={{ fontSize: 20, color: '#94A3B8' }}>⋮</Text></TouchableOpacity>              
              </View>            
            ))}          
          </View>        
        )}        
        
        {activeTab === 'Resume' && (          
          <View>            
            <TouchableOpacity style={styles.uploadBtn} onPress={handleUploadResume}><Text style={styles.uploadBtnText}>+ Upload Resume</Text></TouchableOpacity>            
            <Text style={styles.formatHint}>Accepted: PDF, DOC, DOCX — Max 5MB each</Text>            
            {safeResumes.length === 0 && <Text style={[styles.emptyHint, { marginTop: 16 }]}>No resumes uploaded yet.</Text>}            
            {safeResumes.map((resume) => (              
              <View key={resume.id} style={styles.fileCard}>                
                <View style={styles.fileIconBox}><Text style={styles.fileIconText}>📋</Text></View>                
                <View style={styles.fileInfo}>                  
                  <Text style={styles.fileName} numberOfLines={1}>{resume.name}</Text>                  
                  <Text style={styles.fileMeta}>{resume.size} · Uploaded {resume.uploadedAt}</Text>                
                </View>                
                <TouchableOpacity onPress={() => handleResumeOptions(resume)} style={styles.fileMenu}><Text style={{ fontSize: 20, color: '#94A3B8' }}>⋮</Text></TouchableOpacity>              
              </View>            
            ))}          
          </View>        
        )}      
      </View>      
      
      {/* ════ MODALS ════ */}      
      <Modal visible={isBioModalVisible} animationType="slide">        
        <View style={styles.fullModal}>          
          <View style={styles.modalHeader}>            
            <TouchableOpacity onPress={() => setBioModalVisible(false)}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity>            
            <Text style={styles.modalTitle}>About / Bio</Text>            
            <TouchableOpacity onPress={() => setBioModalVisible(false)}><Text style={styles.modalSave}>Save</Text></TouchableOpacity>          
          </View>          
          <TextInput placeholder="Write your professional summary here..." placeholderTextColor="#94A3B8" multiline style={styles.bigTextInput} value={profile?.summary || ''} onChangeText={(t) => updateProfile({ summary: t })} />        
        </View>      
      </Modal>      
      
      <Modal visible={isEducationModalVisible} animationType="slide">        
        <View style={styles.fullModal}>          
          <View style={styles.modalHeader}>            
            <TouchableOpacity onPress={() => setEducationModalVisible(false)}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity>            
            <Text style={styles.modalTitle}>Add Education</Text>            
            <TouchableOpacity onPress={handleAddEducation}><Text style={styles.modalSave}>Add</Text></TouchableOpacity>          
          </View>          
          <View style={styles.formBody}>            
            <Text style={styles.formLabel}>Degree / Qualification *</Text>            
            <TextInput placeholder="e.g. Doctor of Optometry (OD)" placeholderTextColor="#94A3B8" style={styles.formInput} value={eduForm.degree} onChangeText={(t) => setEduForm({ ...eduForm, degree: t })} />            
            <Text style={styles.formLabel}>Institution *</Text>            
            <TextInput placeholder="e.g. University of Ghana" placeholderTextColor="#94A3B8" style={styles.formInput} value={eduForm.institution} onChangeText={(t) => setEduForm({ ...eduForm, institution: t })} />            
            <Text style={styles.formLabel}>Year</Text>            
            <TextInput placeholder="e.g. 2018" placeholderTextColor="#94A3B8" style={styles.formInput} keyboardType="numeric" value={eduForm.year} onChangeText={(t) => setEduForm({ ...eduForm, year: t })} />            
            <Text style={styles.longPressHint}>Long press any entry to delete it</Text>          
          </View>        
        </View>      
      </Modal>      
      
      <Modal visible={isExperienceModalVisible} animationType="slide">        
        <View style={styles.fullModal}>          
          <View style={styles.modalHeader}>            
            <TouchableOpacity onPress={() => setExperienceModalVisible(false)}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity>            
            <Text style={styles.modalTitle}>Add Experience</Text>            
            <TouchableOpacity onPress={handleAddExperience}><Text style={styles.modalSave}>Add</Text></TouchableOpacity>          
          </View>          
          <View style={styles.formBody}>            
            <Text style={styles.formLabel}>Job Title *</Text>            
            <TextInput placeholder="e.g. Clinical Optometrist" placeholderTextColor="#94A3B8" style={styles.formInput} value={expForm.title} onChangeText={(t) => setExpForm({ ...expForm, title: t })} />            
            <Text style={styles.formLabel}>Clinic / Hospital *</Text>            
            <TextInput placeholder="e.g. Korle-Bu Teaching Hospital" placeholderTextColor="#94A3B8" style={styles.formInput} value={expForm.clinic} onChangeText={(t) => setExpForm({ ...expForm, clinic: t })} />            
            <Text style={styles.formLabel}>Duration</Text>            
            <TextInput placeholder="e.g. Jan 2020 – Present" placeholderTextColor="#94A3B8" style={styles.formInput} value={expForm.duration} onChangeText={(t) => setExpForm({ ...expForm, duration: t })} />            
            <Text style={styles.longPressHint}>Long press any entry to delete it</Text>          
          </View>        
        </View>      
      </Modal>      
      
      <Modal visible={isCertModalVisible} animationType="slide">        
        <View style={styles.fullModal}>          
          <View style={styles.modalHeader}>            
            <TouchableOpacity onPress={() => { setCertModalVisible(false); setCertDescription(''); }}><Text style={styles.modalCancel}>Cancel</Text></TouchableOpacity>            
            <Text style={styles.modalTitle}>Upload Certificate</Text>            
            <TouchableOpacity onPress={handleUploadCert}><Text style={styles.modalSave}>Upload</Text></TouchableOpacity>          
          </View>          
          <View style={styles.formBody}>            
            <Text style={styles.formLabel}>Description (optional)</Text>            
            <TextInput placeholder="e.g. Advanced Glaucoma Management — 4 CME Credits" placeholderTextColor="#94A3B8" multiline style={[styles.formInput, { height: 100, textAlignVertical: 'top' }]} value={certDescription} onChangeText={setCertDescription} />            
            <Text style={styles.formatHint}>Accepted: PDF, JPG, PNG — Max 10MB</Text>            
            <TouchableOpacity style={[styles.uploadBtn, { marginTop: 24 }]} onPress={handleUploadCert}><Text style={styles.uploadBtnText}>Choose File & Upload</Text></TouchableOpacity>          
          </View>        
        </View>      
      </Modal>      
      
      <Modal visible={isSkillModalVisible} transparent animationType="fade">        
        <View style={styles.modalBg}>          
          <View style={styles.modalSmall}>            
            <TextInput placeholder="Type Skill Name" style={styles.inputStyle} value={newSkill} onChangeText={setNewSkill} autoFocus />            
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 }}>              
              <TouchableOpacity onPress={() => setSkillModalVisible(false)} style={{ marginRight: 15 }}><Text>Cancel</Text></TouchableOpacity>              
              <TouchableOpacity onPress={handleAddSkill}><Text style={{ color: '#0F766E', fontWeight: '700' }}>Add</Text></TouchableOpacity>            
            </View>          
          </View>        
        </View>      
      </Modal>      
      
      <Modal visible={isPostModalVisible} animationType="slide">        
        <View style={styles.fullModal}>          
          <View style={styles.modalHeader}>            
            <TouchableOpacity onPress={() => { setPostModalVisible(false); setEditingPostId(null); setPostText(''); }}><Text style={styles.modalCancel}>Close</Text></TouchableOpacity>            
            <Text style={styles.modalTitle}>{editingPostId ? 'Edit Post' : 'New Post'}</Text>            
            <TouchableOpacity onPress={handleFinalPost}><Text style={styles.modalSave}>{editingPostId ? 'Update' : 'Post'}</Text></TouchableOpacity>          
          </View>          
          <TextInput placeholder="Write something..." multiline style={styles.bigTextInput} value={postText} onChangeText={setPostText} />        
        </View>      
      </Modal>

      {/* ✅ NEW - Availability Modal */}
      <Modal visible={isAvailabilityModalVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={[styles.modalSmall, { padding: 0, overflow: 'hidden' }]}>
            <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#1E293B', textAlign: 'center' }}>Availability Status</Text>
            </View>
            {(['Immediate', 'Within 1 Month', 'Within 3 Months', 'Not Looking'] as const).map((opt) => (
              <TouchableOpacity
                key={opt}
                style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: profile?.availability === opt ? '#E0F2F1' : '#fff' }}
                onPress={() => { updateProfile({ availability: opt }); setAvailabilityModalVisible(false); }}
              >
                <Text style={{ fontSize: 14, color: profile?.availability === opt ? '#0F766E' : '#1E293B', fontWeight: profile?.availability === opt ? '700' : '400' }}>
                  {opt === 'Immediate' ? '🟢 ' : opt === 'Not Looking' ? '🔴 ' : '🟡 '}{opt}
                </Text>
                {profile?.availability === opt && <Text style={{ color: '#0F766E' }}>✓</Text>}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={{ padding: 16, alignItems: 'center' }} onPress={() => setAvailabilityModalVisible(false)}>
              <Text style={{ color: '#64748B', fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ✅ NEW - Language Modal */}
      <Modal visible={isLanguageModalVisible} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalSmall}>
            <Text style={{ fontWeight: '700', fontSize: 15, marginBottom: 12, color: '#1E293B' }}>Add Language</Text>
            <TextInput placeholder="e.g. Tamil, English, Hindi" style={styles.inputStyle} value={newLanguage} onChangeText={setNewLanguage} autoFocus />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 14, gap: 16 }}>
              <TouchableOpacity onPress={() => { setLanguageModalVisible(false); setNewLanguage(''); }}>
                <Text style={{ color: '#64748B' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => {
                if (newLanguage.trim()) { addLanguage(newLanguage.trim()); setNewLanguage(''); setLanguageModalVisible(false); }
              }}>
                <Text style={{ color: '#0F766E', fontWeight: '700' }}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      <View style={{ height: 100 }} />    
    </ScrollView>  
  );
};

const styles = StyleSheet.create({  
  container: { flex: 1, backgroundColor: '#F1F5F9' },  
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: 50, alignItems: 'center', backgroundColor: '#fff' },  
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#1E293B' },  
  saveBtn: { backgroundColor: '#0F766E', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10 },  
  saveBtnText: { color: '#fff', fontWeight: '700' },  
  profileTopCard: { backgroundColor: '#fff', marginBottom: 8, paddingBottom: 20, ...SHADOWS.card },  
  coverBand: { height: 90, backgroundColor: '#0F766E' },  
  avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#CBD5E1', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', borderWidth: 3, borderColor: '#fff', marginLeft: 16, marginTop: -40 },  
  avatarImage: { width: '100%', height: '100%' },  
  avatarPlaceholder: { color: '#64748B', fontSize: 10, textAlign: 'center', fontWeight: '600' },  
  nameBlock: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 },  
  nameInput: { fontSize: 18, fontWeight: '700', color: '#1E293B', padding: 0 },  
  roleInput: { fontSize: 13, color: '#475569', marginTop: 4, padding: 0 },  
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginTop: 8 },  
  infoIcon: { fontSize: 14, marginRight: 8 },  
  infoInput: { flex: 1, fontSize: 13, color: '#334155', padding: 0 },  
  contactDivider: { height: 1, backgroundColor: '#E2E8F0', marginHorizontal: 16, marginTop: 14, marginBottom: 4 },  
  requiredStar: { color: '#EF4444', fontWeight: '700', fontSize: 14, marginLeft: 4 },  
  incompleteWarning: { marginHorizontal: 16, marginTop: 12, backgroundColor: '#FFF9C4', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#F9A825' },  
  incompleteText: { color: '#F57F17', fontSize: 12, fontWeight: '600', textAlign: 'center' },  
  linkedinSection: { backgroundColor: '#fff', marginBottom: 8, paddingHorizontal: 16, paddingVertical: 16, ...SHADOWS.card },  
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },  
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },  
  editLink: { fontSize: 13, color: '#0F766E', fontWeight: '600' },  
  bioText: { fontSize: 14, color: '#334155', lineHeight: 22 },  
  addHint: { fontSize: 13, color: '#0F766E', fontStyle: 'italic' },  
  entryRow: { flexDirection: 'row', marginBottom: 14, alignItems: 'flex-start' },  
  entryDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#0F766E', marginTop: 5, marginRight: 12 },  
  entryContent: { flex: 1 },  
  entryTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B' },  
  entrySubtitle: { fontSize: 13, color: '#475569', marginTop: 2 },  
  entryMeta: { fontSize: 12, color: '#94A3B8', marginTop: 2 },  
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#fff', marginBottom: 8, padding: 16, ...SHADOWS.card },  
  stat: { alignItems: 'center' },  
  statNum: { fontSize: 18, fontWeight: '700', color: '#1E293B' },  
  statLab: { fontSize: 11, color: '#64748B' },  
  addSkillBtn: { width: 28, height: 28, backgroundColor: '#0F766E', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },  
  addSkillText: { color: '#fff', fontSize: 20, fontWeight: '700', lineHeight: 22 },  
  skillContainer: { flexDirection: 'row', flexWrap: 'wrap' },  
  skillChip: { backgroundColor: '#E0F2F1', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, marginRight: 8, marginBottom: 8, borderWidth: 1, borderColor: '#B2DFDB' },  
  skillText: { color: '#0F766E', fontSize: 12, fontWeight: '600' },  
  emptyHint: { color: '#94A3B8', fontSize: 12, fontStyle: 'italic' },  
  tabHeader: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },  
  tabBtn: { flex: 1, paddingVertical: 13, alignItems: 'center' },  
  activeTabBtn: { borderBottomWidth: 3, borderBottomColor: '#0F766E' },  
  tabBtnText: { fontSize: 12, color: '#64748B' },  
  activeTabBtnText: { color: '#0F766E', fontWeight: '700' },  
  tabContent: { padding: 16, backgroundColor: '#fff' },  
  createPostBtn: { backgroundColor: '#fff', padding: 15, borderRadius: 12, borderStyle: 'dashed', borderWidth: 1, borderColor: '#0F766E', alignItems: 'center', marginBottom: 16 },  
  createPostText: { color: '#0F766E', fontWeight: '700' },  
  postCard: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },  
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },  
  postTime: { fontSize: 11, color: '#94A3B8' },  
  postText: { fontSize: 14, color: '#1E293B', lineHeight: 20 },  
  appliedCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },  
  appliedIconBox: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#E0F2F1', justifyContent: 'center', alignItems: 'center', marginRight: 12 },  
  appliedInfo: { flex: 1 },  
  appliedTitle: { fontSize: 13, fontWeight: '700', color: '#1E293B' },  
  appliedCompany: { fontSize: 12, color: '#475569', marginTop: 2 },  
  appliedDate: { fontSize: 11, color: '#94A3B8', marginTop: 3 },  
  appliedBadge: { backgroundColor: '#D1FAE5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },  
  appliedBadgeText: { fontSize: 10, color: '#065F46', fontWeight: '700' },  
  uploadBtn: { backgroundColor: '#0F766E', padding: 14, borderRadius: 12, alignItems: 'center', marginBottom: 8 },  
  uploadBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },  
  formatHint: { fontSize: 11, color: '#94A3B8', textAlign: 'center', marginBottom: 8 },  
  fileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: '#E2E8F0' },  
  fileIconBox: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#E0F2F1', justifyContent: 'center', alignItems: 'center', marginRight: 12 },  
  fileIconText: { fontSize: 20 },  
  fileInfo: { flex: 1 },  
  fileName: { fontSize: 13, fontWeight: '700', color: '#1E293B' },  
  fileDesc: { fontSize: 12, color: '#475569', marginTop: 2, lineHeight: 16 },  
  fileMeta: { fontSize: 11, color: '#94A3B8', marginTop: 3 },  
  fileMenu: { paddingLeft: 8, paddingVertical: 4 },  
  fullModal: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: 50 },  
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#fff' },  
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },  
  modalCancel: { fontSize: 14, color: '#64748B' },  
  modalSave: { fontSize: 14, fontWeight: '700', color: '#0F766E' },  
  bigTextInput: { flex: 1, padding: 20, fontSize: 15, color: '#1E293B', textAlignVertical: 'top', lineHeight: 24 },  
  formBody: { padding: 20 },  
  formLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginTop: 16, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },  
  formInput: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, fontSize: 14, color: '#1E293B', backgroundColor: '#fff' },  
  longPressHint: { fontSize: 11, color: '#94A3B8', fontStyle: 'italic', marginTop: 24, textAlign: 'center' },  
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },  
  modalSmall: { backgroundColor: '#fff', padding: 20, borderRadius: 15 },  
  inputStyle: { borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 10 },
});