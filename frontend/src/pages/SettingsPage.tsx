import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ArrowLeft, KeyRound, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { authApi } from '../services/endpoints.js';
import { extractError } from '../services/api.js';
import { PageHeader } from '../components/PageHeader.js';
import { Spinner } from '../components/Spinner.js';

export function SettingsPage() {
  const { user, loading } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const mutation = useMutation({
    mutationFn: () => authApi.changePassword({ currentPassword, newPassword }),
    onSuccess: () => {
      toast.success('Mot de passe modifié');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (e) => toast.error(extractError(e)),
  });

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return toast.error('Le nouveau mot de passe doit contenir au moins 6 caractères');
    if (newPassword !== confirmPassword) return toast.error('Les mots de passe ne correspondent pas');
    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-lg animate-fade-in px-4 py-8">
      <Link to="/select-group" className="mb-4 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Retour
      </Link>

      <PageHeader title="Mon compte" subtitle={user.email} />

      <div className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <KeyRound className="h-5 w-5 text-brand-600" /> Changer le mot de passe
        </h2>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label">Mot de passe actuel</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input"
              required
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="label">Nouveau mot de passe</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="label">Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>
          <button type="submit" disabled={mutation.isPending} className="btn-primary w-full">
            {mutation.isPending ? <Spinner className="text-surface-950" /> : (
              <>
                <Lock className="h-4 w-4" /> Enregistrer le nouveau mot de passe
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
