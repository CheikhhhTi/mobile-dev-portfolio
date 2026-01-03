import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, User, LogOut, Edit2, Trash2, X } from 'lucide-react';
import './App.css';
import { supabase } from './supabaseClient';

const HadithLibrary = () => {
  const [user, setUser] = useState(null);
  const [isTeacher, setIsTeacher] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginName, setLoginName] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [hadiths, setHadiths] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newHadith, setNewHadith] = useState({
    title: '',
    arabicText: '',
    transliteration: '',
    translation: '',
    explanation: '',
    source: '',
    category: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    checkUser();
    loadHadiths();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      // Check if user is a teacher
      const { data: userData } = await supabase
        .from('users')
        .select('is_teacher')
        .eq('id', session.user.id)
        .single();
      
      setIsTeacher(userData?.is_teacher || false);
    }
    setLoading(false);
  };

  const loadHadiths = async () => {
    try {
      const { data, error } = await supabase
        .from('hadiths')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHadiths(data || []);
    } catch (error) {
      console.error('Error loading hadiths:', error.message);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    
    try {
      if (isSignup) {
        // Sign up
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: loginEmail,
          password: loginPassword,
        });

        if (authError) throw authError;

        // Insert user profile
        const { error: profileError } = await supabase
          .from('users')
          .insert([{ 
            id: authData.user.id,
            email: loginEmail,
            name: loginName 
          }]);

        if (profileError) throw profileError;

        alert('Account created! Please check your email to verify your account.');
      } else {
        // Sign in
        const { data, error } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password: loginPassword,
        });

        if (error) throw error;
        setUser(data.user);
        
        // Check if new user is a teacher
        const { data: userData } = await supabase
          .from('users')
          .select('is_teacher')
          .eq('id', data.user.id)
          .single();
        
        setIsTeacher(userData?.is_teacher || false);
      }

      setLoginEmail('');
      setLoginPassword('');
      setLoginName('');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsTeacher(false);
    setShowAddForm(false);
  };

  const handleAddHadith = async () => {
    if (!newHadith.title || !newHadith.translation) {
      alert('Please fill in at least the title and translation');
      return;
    }

    if (!isTeacher) {
      alert('Only teachers can add hadiths. Please contact an admin to get teacher access.');
      return;
    }

    try {
      // Get teacher name from users table
      const { data: userData } = await supabase
        .from('users')
        .select('name')
        .eq('id', user.id)
        .single();

      if (editingId) {
        // Update existing hadith
        const { error } = await supabase
          .from('hadiths')
          .update({
            title: newHadith.title,
            arabic_text: newHadith.arabicText,
            transliteration: newHadith.transliteration,
            translation: newHadith.translation,
            explanation: newHadith.explanation,
            source: newHadith.source,
            category: newHadith.category,
            date: newHadith.date,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingId);

        if (error) throw error;
      } else {
        // Insert new hadith
        const { error } = await supabase
          .from('hadiths')
          .insert([{
            title: newHadith.title,
            arabic_text: newHadith.arabicText,
            transliteration: newHadith.transliteration,
            translation: newHadith.translation,
            explanation: newHadith.explanation,
            source: newHadith.source,
            category: newHadith.category,
            date: newHadith.date,
            teacher_id: user.id,
            teacher_name: userData?.name || 'Unknown'
          }]);

        if (error) throw error;
      }

      await loadHadiths();
      setNewHadith({
        title: '',
        arabicText: '',
        transliteration: '',
        translation: '',
        explanation: '',
        source: '',
        category: '',
        date: new Date().toISOString().split('T')[0]
      });
      setShowAddForm(false);
      setEditingId(null);
    } catch (error) {
      alert('Error saving hadith: ' + error.message);
    }
  };

  const handleEdit = (hadith) => {
    setNewHadith({
      title: hadith.title,
      arabicText: hadith.arabic_text || '',
      transliteration: hadith.transliteration || '',
      translation: hadith.translation,
      explanation: hadith.explanation || '',
      source: hadith.source || '',
      category: hadith.category || '',
      date: hadith.date
    });
    setEditingId(hadith.id);
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this hadith?')) {
      try {
        const { error } = await supabase
          .from('hadiths')
          .delete()
          .eq('id', id);

        if (error) throw error;
        await loadHadiths();
      } catch (error) {
        alert('Error deleting hadith: ' + error.message);
      }
    }
  };

  const filteredHadiths = hadiths.filter(hadith =>
    hadith.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hadith.translation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (hadith.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (hadith.source || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="app-container"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="app-container">
      <div className="pattern-bg"></div>

      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <BookOpen size={32} className="header-icon" />
            <div>
              <h1 className="header-title">Hadith Library</h1>
              <p className="header-subtitle">DAUST Muslim Student Association</p>
            </div>
          </div>
          
          {!user ? (
            <div className="login-section">
              {isSignup && (
                <input
                  type="text"
                  placeholder="Your name..."
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  className="login-input"
                />
              )}
              <input
                type="email"
                placeholder="Email..."
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="login-input"
              />
              <input
                type="password"
                placeholder="Password..."
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAuth(e)}
                className="login-input"
              />
              <button onClick={handleAuth} className="login-btn" type="button">
                <User size={20} />
                {isSignup ? 'Sign Up' : 'Login'}
              </button>
              <button 
                onClick={() => setIsSignup(!isSignup)} 
                className="toggle-auth-btn"
                type="button"
              >
                {isSignup ? 'Have an account? Login' : 'Need an account? Sign Up'}
              </button>
            </div>
          ) : (
            <div className="user-section">
              <span className="welcome-text">
                Welcome, {user.email} {isTeacher && '(Teacher)'}
              </span>
              <button onClick={handleLogout} className="logout-btn">
                <LogOut size={20} />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="main-content">
        <div className="search-section">
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search hadiths by title, category, or source..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          {user && isTeacher && (
            <button
              onClick={() => {
                setShowAddForm(!showAddForm);
                setEditingId(null);
                setNewHadith({
                  title: '',
                  arabicText: '',
                  transliteration: '',
                  translation: '',
                  explanation: '',
                  source: '',
                  category: '',
                  date: new Date().toISOString().split('T')[0]
                });
              }}
              className="add-btn"
            >
              <Plus size={20} />
              Add Hadith
            </button>
          )}
        </div>

        {showAddForm && (
          <div className="form-container">
            <div className="form-header">
              <h2 className="form-title">
                {editingId ? 'Edit Hadith' : 'Add New Hadith'}
              </h2>
              <button onClick={() => {
                setShowAddForm(false);
                setEditingId(null);
              }} className="close-btn">
                <X size={24} />
              </button>
            </div>
            
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Title *</label>
                <input
                  type="text"
                  value={newHadith.title}
                  onChange={(e) => setNewHadith({...newHadith, title: e.target.value})}
                  placeholder="e.g., The Importance of Patience"
                />
              </div>

              <div className="form-group full-width">
                <label>Arabic Text</label>
                <textarea
                  value={newHadith.arabicText}
                  onChange={(e) => setNewHadith({...newHadith, arabicText: e.target.value})}
                  rows="3"
                  dir="rtl"
                  placeholder="النص العربي للحديث"
                />
              </div>

              <div className="form-group full-width">
                <label>Transliteration</label>
                <textarea
                  value={newHadith.transliteration}
                  onChange={(e) => setNewHadith({...newHadith, transliteration: e.target.value})}
                  rows="2"
                  placeholder="Phonetic pronunciation..."
                />
              </div>

              <div className="form-group full-width">
                <label>Translation *</label>
                <textarea
                  value={newHadith.translation}
                  onChange={(e) => setNewHadith({...newHadith, translation: e.target.value})}
                  rows="3"
                  placeholder="English translation of the hadith..."
                />
              </div>

              <div className="form-group full-width">
                <label>Explanation & Lessons</label>
                <textarea
                  value={newHadith.explanation}
                  onChange={(e) => setNewHadith({...newHadith, explanation: e.target.value})}
                  rows="4"
                  placeholder="Detailed explanation, context, and lessons learned..."
                />
              </div>

              <div className="form-group">
                <label>Source</label>
                <input
                  type="text"
                  value={newHadith.source}
                  onChange={(e) => setNewHadith({...newHadith, source: e.target.value})}
                  placeholder="e.g., Sahih al-Bukhari 6114"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  value={newHadith.category}
                  onChange={(e) => setNewHadith({...newHadith, category: e.target.value})}
                  placeholder="e.g., Character, Prayer, Charity"
                />
              </div>

              <div className="form-group">
                <label>Class Date</label>
                <input
                  type="date"
                  value={newHadith.date}
                  onChange={(e) => setNewHadith({...newHadith, date: e.target.value})}
                />
              </div>
            </div>

            <div className="form-actions">
              <button onClick={handleAddHadith} className="submit-btn">
                {editingId ? 'Update Hadith' : 'Save Hadith'}
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingId(null);
                }}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="hadiths-list">
          {filteredHadiths.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={48} className="empty-icon" />
              <p className="empty-text">
                {searchTerm ? 'No hadiths found matching your search.' : 'No hadiths added yet. Teachers can add hadiths to get started.'}
              </p>
            </div>
          ) : (
            filteredHadiths.map((hadith) => (
              <div key={hadith.id} className="hadith-card">
                <div className="hadith-content">
                  <div className="hadith-header">
                    <div className="hadith-title-section">
                      <h3 className="hadith-title">{hadith.title}</h3>
                      <div className="hadith-tags">
                        {hadith.category && (
                          <span className="tag tag-category">{hadith.category}</span>
                        )}
                        {hadith.source && (
                          <span className="tag tag-source">{hadith.source}</span>
                        )}
                        <span className="tag tag-date">
                          {new Date(hadith.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    
                    {user && isTeacher && hadith.teacher_id === user.id && (
                      <div className="hadith-actions">
                        <button onClick={() => handleEdit(hadith)} className="action-btn edit-btn">
                          <Edit2 size={20} />
                        </button>
                        <button onClick={() => handleDelete(hadith.id)} className="action-btn delete-btn">
                          <Trash2 size={20} />
                        </button>
                      </div>
                    )}
                  </div>

                  {hadith.arabic_text && (
                    <div className="arabic-text">
                      <p dir="rtl">{hadith.arabic_text}</p>
                    </div>
                  )}

                  {hadith.transliteration && (
                    <div className="transliteration">
                      <p>{hadith.transliteration}</p>
                    </div>
                  )}

                  <div className="translation-section">
                    <h4>Translation:</h4>
                    <p>{hadith.translation}</p>
                  </div>

                  {hadith.explanation && (
                    <div className="explanation-section">
                      <h4>Explanation & Lessons:</h4>
                      <p>{hadith.explanation}</p>
                    </div>
                  )}

                  <div className="hadith-footer">
                    <span>Taught by: <strong>{hadith.teacher_name}</strong></span>
                    <span>Added on {new Date(hadith.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <p className="footer-quote">
            "The strong is the one who controls himself while in anger."
          </p>
          <p className="footer-source">Sahih al-Bukhari 6114</p>
          <p className="footer-copyright">DAUST Muslim Student Association © 2024</p>
        </div>
      </footer>
    </div>
  );
};

export default HadithLibrary;