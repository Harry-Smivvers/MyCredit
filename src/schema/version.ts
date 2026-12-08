// Schema-Version des Antrags, ohne ajv zu laden (für die Speicher-Schnittstelle).
import antragSchema from '../../specs/schema/antrag.schema.json' with { type: 'json' };

/** Schema-Version des Antrags. Die Speicher-Schnittstelle speichert sie mit. */
export const SCHEMA_VERSION: number = antragSchema['x-schemaVersion'];
