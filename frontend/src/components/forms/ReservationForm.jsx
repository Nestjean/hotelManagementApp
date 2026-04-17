import React, { useState, useEffect } from 'react';
// CORRECTION : Importer via l'index
import { Form, Input, Select, Label, FormGroup } from '../ui';

/**
 * Formulaire de création et modification de réservation
 */
const ReservationForm = ({ reservation, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    clientId: '',
    chambreId: '',
    dateArrivee: '',
    dateDepart: '',
    nombrePersonnes: 1,
    statut: 'confirmee'
  });

  useEffect(() => {
    if (reservation) {
      setFormData(reservation);
    }
  }, [reservation]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Form onSubmit={handleSubmit}>
      <FormGroup>
        <Label htmlFor="clientId" required>ID Client</Label>
        <Input
          id="clientId"
          name="clientId"
          value={formData.clientId}
          onChange={handleChange}
          required
        />
      </FormGroup>

      <FormGroup>
        <Label htmlFor="chambreId" required>ID Chambre</Label>
        <Input
          id="chambreId"
          name="chambreId"
          value={formData.chambreId}
          onChange={handleChange}
          required
        />
      </FormGroup>

      <div className="grid grid-cols-2 gap-4">
        <FormGroup>
          <Label htmlFor="dateArrivee" required>Date d'arrivée</Label>
          <Input
            id="dateArrivee"
            name="dateArrivee"
            type="date"
            value={formData.dateArrivee}
            onChange={handleChange}
            required
          />
        </FormGroup>

        <FormGroup>
          <Label htmlFor="dateDepart" required>Date de départ</Label>
          <Input
            id="dateDepart"
            name="dateDepart"
            type="date"
            value={formData.dateDepart}
            onChange={handleChange}
            required
          />
        </FormGroup>
      </div>

      <FormGroup>
        <Label htmlFor="statut">Statut</Label>
        <Select
          id="statut"
          name="statut"
          value={formData.statut}
          onChange={handleChange}
          options={[
            { value: 'confirmee', label: 'Confirmée' },
            { value: 'en_attente', label: 'En attente' },
            { value: 'annulee', label: 'Annulée' }
          ]}
        />
      </FormGroup>

      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700"
        >
          {reservation ? 'Modifier' : 'Créer'} la réservation
        </button>
      </div>
    </Form>
  );
};

export default ReservationForm;