# Database Schema (MongoDB / Mongoose)

## User
- `name`: String (required)
- `email`: String (required, unique, indexed)
- `passwordHash`: String (required, bcrypt/argon2)
- `profile`: `{ age: Number, sex: String, bloodGroup: String }`
- `preferences`: `{ emailNotifications: Boolean, theme: String }`
- `createdAt`: Date

## MedicalReport
- `userId`: ObjectId (ref: User, indexed)
- `originalFilename`: String (required)
- `storageKey`: String (required, private)
- `mimeType`: String
- `fileSize`: Number
- `reportType`: String
- `reportDate`: Date
- `processingStatus`: Enum (`pending`, `processing`, `completed`, `failed`, `needs_review`)
- `extractedParameters`: Array of structured parameter subdocuments
- `extractionWarnings`: Array of Strings
- `analysisSummary`: String
- `createdAt`: Date

## Analysis
- `reportId`: ObjectId (ref: MedicalReport, indexed)
- `userId`: ObjectId (ref: User, indexed)
- `validatedParameters`: Array
- `explanations`: Array of structured educational explanations
- `confidence`: Number
- `isMock`: Boolean
- `createdAt`: Date

## Conversation
- `userId`: ObjectId (ref: User, indexed)
- `reportId`: ObjectId (ref: MedicalReport, optional)
- `messages`: Array of `{ role, content, timestamp }`
- `createdAt`: Date
