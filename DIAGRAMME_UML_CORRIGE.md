# 🏗️ Diagramme UML Corrigé et Architecture Complète

## 📋 Table des matières
1. [Diagramme UML complet](#diagramme-uml-complet)
2. [Explication détaillée des relations](#explication-détaillée-des-relations)
3. [Principes d'architecture](#principes-darchitecture)
4. [Exemples pratiques](#exemples-pratiques)

---

## Diagramme UML Complet

```mermaid
erDiagram
    USER ||--o{ DEPARTMENT : "gère (managedDepartments)"
    USER ||--o{ NOTIFICATION : "reçoit"
    USER ||--o{ LEAVE : "crée (user)"
    USER ||--o{ CERTIFICATE : "crée (user)"
    USER }o--|| DEPARTMENT : "appartient à"

    DEPARTMENT ||--o{ EMPLOYEE : "emploie"
    DEPARTMENT ||--o{ POSITION : "a"
    DEPARTMENT }o--|| USER : "est géré par"

    POSITION ||--o{ EMPLOYEE : "est occupé par"
    POSITION }o--|| DEPARTMENT : "appartient à"

    EMPLOYEE ||--o{ LEAVE : "fait (employee)"
    EMPLOYEE ||--o{ CERTIFICATE : "demande (employee)"
    EMPLOYEE ||--o{ CONTRACT : "a"
    EMPLOYEE ||--o{ MESSAGE : "est associé à"
    EMPLOYEE }o--|| DEPARTMENT : "travaille dans"
    EMPLOYEE }o--|| POSITION : "occupe"

    LEAVE }o--|| EMPLOYEE : "appartient à"
    LEAVE }o--|| USER : "a été créé par"

    CERTIFICATE }o--|| EMPLOYEE : "appartient à"
    CERTIFICATE }o--|| USER : "a été créé par"

    CONTRACT }o--|| EMPLOYEE : "appartient à"

    NOTIFICATION }o--|| USER : "est envoyé à"

    MESSAGE }o--o| EMPLOYEE : "peut être associé à"

    USER {
        int id PK
        string name
        string username UK
        string email UK
        string password
        string role
        string phone
        text address
        date birth_date
        boolean approved
        string photo
        int department_id FK
        array temp_data
        datetime email_verified_at
        datetime created_at
        datetime updated_at
    }

    DEPARTMENT {
        int id PK
        string name
        text description
        int manager_id FK
        datetime created_at
        datetime updated_at
    }

    POSITION {
        int id PK
        string title
        text description
        int department_id FK
        datetime created_at
        datetime updated_at
    }

    EMPLOYEE {
        int id PK
        string first_name
        string last_name
        string cin UK
        date birth_date
        string phone
        text address
        date hire_date
        int department_id FK
        int position_id FK
        decimal salary
        string status
        string photo
        datetime created_at
        datetime updated_at
    }

    LEAVE {
        int id PK
        int employee_id FK
        int user_id FK
        string type
        date start_date
        date end_date
        int days
        text reason
        string status
        text admin_comment
        datetime created_at
        datetime updated_at
    }

    CERTIFICATE {
        int id PK
        int employee_id FK
        string employee_name
        int user_id FK
        string type
        date request_date
        date start_date
        date end_date
        date issue_date
        string status
        text purpose
        text notes
        string photo_url
        datetime created_at
        datetime updated_at
    }

    CONTRACT {
        int id PK
        int employee_id FK
        string type
        date start_date
        date end_date
        string status
        string signatory_type
        string signatory_name
        string contract_photo
        datetime created_at
        datetime updated_at
    }

    NOTIFICATION {
        int id PK
        int user_id FK
        string type
        string title
        string message
        boolean is_read
        string link
        datetime created_at
        datetime updated_at
    }

    MESSAGE {
        int id PK
        string name
        string email
        string topic
        text message
        int employee_id FK
        boolean is_read
        datetime created_at
        datetime updated_at
    }
```

---

## Explication Détaillée des Relations

### 1. User (Utilisateur)
- **department()** : Appartient à 0..1 Département (un utilisateur peut ne pas être dans un département)
- **managedDepartments()** : Gère 0..* Départements (un manager peut gérer plusieurs départements)
- **notifications()** : A 0..* Notifications
- **leaves()** : A créé 0..* Demandes de congé
- **certificates()** : A créé 0..* Demandes de certificat

### 2. Department (Département)
- **manager()** : Appartient à 0..1 User (le manager)
- **employees()** : A 0..* Employés
- **positions()** : A 0..* Postes

### 3. Position (Poste)
- **department()** : Appartient à 0..1 Département
- **employees()** : A 0..* Employés

### 4. Employee (Employé)
- **department()** : Appartient à 0..1 Département
- **position()** : Appartient à 0..1 Poste
- **leaves()** : A 0..* Demandes de congé
- **certificates()** : A 0..* Certificats
- **contracts()** : A 0..* Contrats
- **messages()** : A 0..* Messages

### 5. Leave (Demande de congé)
- **employee()** : Appartient à 0..1 Employé
- **user()** : Appartient à 1 User (qui a créé la demande)

### 6. Certificate (Certificat)
- **employee()** : Appartient à 0..1 Employé
- **user()** : Appartient à 1 User (qui a créé la demande)

### 7. Contract (Contrat)
- **employee()** : Appartient à 1 Employé

### 8. Notification (Notification)
- **user()** : Appartient à 1 User

### 9. Message (Message)
- **employee()** : Appartient à 0..1 Employé (optionnel)

---

## Principes d'Architecture

### 🔄 Séparation User vs Employee
| Critère | User | Employee |
|---------|------|----------|
| **Authentification** | Se connecte avec email/mot de passe | Ne se connecte pas |
| **Profil** | Pour l'accès système | Pour les données professionnelles |
| **Durée de vie** | Peut être désactivé (approved=false) | Reste pour les archives |
| **Relations** | Crée des demandes, reçoit des notifications | Est lié aux contrats, salaires, etc. |

### 🗑️ Règles de Suppression (On Delete)
- **User supprimé** : Ses notifications, leaves, certificates sont supprimés (`cascade`)
- **Employee supprimé** : Ses leaves, certificates, contracts sont supprimés (`cascade`)
- **Department/Position supprimé** : Les employés associés conservent leur enregistrement (`set null`)

---

## Exemples Pratiques

### Exemple 1 : Demande de congé
1. **User Youssef** se connecte et crée une demande de congé
2. La demande est liée à :
   - **User Youssef** (qui l'a créée)
   - **Employee Youssef** (ses informations professionnelles)
3. Le système route la demande au **User Ahmed** (manager du département de Youssef)
4. Ahmed valide, une **Notification** est envoyée à User Youssef

### Exemple 2 : Gestion des départements
- **User Ahmed** (manager) → gère le **Département Informatique**
- Le **Département Informatique** → contient :
  - **Employee Youssef** → lié à **User Youssef**
  - **Employee Amine** → lié à **User Amine**
  - **Position Développeur**

---

## Points Clés de la Correction par rapport au Diagramme Initial
✅ Ajout des relations User ↔ Leave et User ↔ Certificate  
✅ Correction des multiplicités (0..1 pour les relations nullable)  
✅ Ajout des relations inverses manquantes  
✅ Séparation claire entre User et Employee  
✅ Documentation complète des règles métier

---

*Ce diagramme respecte les principes SOLID et les bonnes pratiques de modélisation UML pour un système RH.*
