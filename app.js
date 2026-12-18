/* Ascension Pal — static demo. Dependency-free.
   All state is browser-local. No network calls, uploads, accounts or live AI. */
(() => {
  'use strict';

  const KEY = 'ascensionPal.demo.v1';
  const HYGIENE_KEY = 'ascensionPal.hygiene.v1';
  const FASHION_KEY = 'ascensionPal.fashion.v1';
  const PUBERTY_KEY = 'ascensionPal.puberty.v1';
  const PHARMACOLOGY_KEY = 'ascensionPal.pharmacology.v1';
  const ENDOCRINOLOGY_KEY = 'ascensionPal.endocrinology.v1';
  const CHARISMA_KEY = 'ascensionPal.charisma.v1';
  const DEBLOAT_KEY = 'ascensionPal.debloating.v1';
  const EVIDENCE_KEY = 'ascensionPal.evidence.v1';
  const DEMO_NOTE = 'Demo only. Sample data, browser-local, no accounts or model connected.';
  const CLOUD_CONFIGURED = (() => {
    const cfg = window.ASCENSION_SUPABASE || {};
    return Boolean(String(cfg.url || '').trim() && String(cfg.anonKey || '').trim());
  })();

  const VIEW_TITLES = {
    setup: 'Set up',
    today: 'Today',
    face: 'Face Check',
    plan: 'Plan',
    progress: 'Progress',
    guide: 'Guide',
    products: 'Products',
    settings: 'Settings',
  };

  const TAB_VIEWS = ['today', 'face', 'plan', 'progress', 'guide'];
  const PRIORITY_LABELS = {
    skin: 'Skin', hair: 'Hair', grooming: 'Grooming', style: 'Style',
    sleep: 'Sleep', posture: 'Posture', fitness: 'Fitness', confidence: 'Confidence',
  };
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const BEST_TIMES = { morning: 'Morning', lunch: 'Lunch', evening: 'Evening' };

  // Hair toolkit fixtures. Starting routine steps are editable examples, not advice.
  const DEFAULT_HAIR_STEPS = {
    Mon: ['Wash with shampoo', 'Condition mid-lengths'],
    Tue: ['Rinse with water'],
    Wed: ['Wash with shampoo'],
    Thu: ['Rinse with water'],
    Fri: ['Wash with shampoo', 'Condition mid-lengths'],
    Sat: ['Rinse with water'],
    Sun: ['Condition and air dry'],
  };
  const HAIR_PRODUCT_TYPES = [
    { value: 'shampoo', label: 'Shampoo' },
    { value: 'conditioner', label: 'Conditioner' },
    { value: 'styling', label: 'Styling product' },
    { value: 'leave-in', label: 'Leave-in product' },
    { value: 'tool', label: 'Comb or brush' },
    { value: 'other', label: 'Other' },
  ];
  const HAIRCUT_REFS = [
    { value: '', label: 'No haircut reference' },
    { value: 'written-short-back', label: 'Written — short back and sides' },
    { value: 'written-textured-top', label: 'Written — textured top, tight sides' },
    { value: 'written-longer-top', label: 'Written — longer top, blended sides' },
    { value: 'sample-crop', label: 'Sample — textured crop' },
    { value: 'sample-side-part', label: 'Sample — classic side part' },
    { value: 'sample-buzz', label: 'Sample — buzz cut' },
  ];

  // Diet toolkit fixtures. The board, journal and list start empty; every entry is yours.
  const DIET_DAYS = [
    { key: 'mon', label: 'Mon' },
    { key: 'tue', label: 'Tue' },
    { key: 'wed', label: 'Wed' },
    { key: 'thu', label: 'Thu' },
    { key: 'fri', label: 'Fri' },
    { key: 'sat', label: 'Sat' },
    { key: 'sun', label: 'Sun' },
  ];
  const DIET_MEALS = [
    { key: 'breakfast', label: 'Breakfast', placeholder: 'e.g. Oats and fruit' },
    { key: 'lunch', label: 'Lunch', placeholder: 'e.g. Sandwich and salad' },
    { key: 'dinner', label: 'Dinner', placeholder: 'e.g. Rice and vegetables' },
    { key: 'snack', label: 'Snack', placeholder: 'e.g. Yoghurt' },
  ];

  // Training toolkit. The week starts blank; every focus, exercise and note is yours.
  const TRAINING_FOCUS_MAX = 60;
  const TRAINING_EXERCISES_MAX = 300;
  const TRAINING_NOTE_MAX = 200;
  const TRAINING_SESSION_EXERCISES_MAX = 400;

  // Skincare toolkit. Four starter steps per checklist; every label is editable
  // and every tick is the user's own. No brand names, products, prices or advice.
  const SKINCARE_STEP_TEXT_MAX = 90;
  const SKINCARE_PRODUCT_NAME_MAX = 60;
  const SKINCARE_PRODUCT_NOTE_MAX = 200;
  const SKINCARE_PRODUCT_TYPES = [
    { value: 'cleanser', label: 'Cleanser' },
    { value: 'moisturiser', label: 'Moisturiser' },
    { value: 'sunscreen', label: 'Sunscreen' },
    { value: 'treatment', label: 'Treatment or active' },
    { value: 'other', label: 'Other' },
  ];
  const SKINCARE_STEPS = [
    { id: 'am-1', slot: 'am', text: 'Rinse with lukewarm water' },
    { id: 'am-2', slot: 'am', text: 'Cleanse' },
    { id: 'am-3', slot: 'am', text: 'Moisturise' },
    { id: 'am-4', slot: 'am', text: 'Sunscreen' },
    { id: 'pm-1', slot: 'pm', text: 'Remove sunscreen' },
    { id: 'pm-2', slot: 'pm', text: 'Cleanse' },
    { id: 'pm-3', slot: 'pm', text: 'Treatment, if you use one' },
    { id: 'pm-4', slot: 'pm', text: 'Moisturise before bed' },
  ];

  // Hygiene & Products toolkit. Starter routines are editable examples, not advice.
  // The shelf and restock list start empty; every product and note is yours.
  const HYGIENE_NAME_MAX = 60;
  const HYGIENE_NOTE_MAX = 200;
  const HYGIENE_STEP_TEXT_MAX = 90;
  const HYGIENE_CATEGORIES = [
    { value: 'body', label: 'Body' },
    { value: 'hair', label: 'Hair' },
    { value: 'oral', label: 'Oral' },
    { value: 'nails', label: 'Nails & Feet' },
    { value: 'fragrance', label: 'Fragrance' },
    { value: 'other', label: 'Other' },
  ];
  const HYGIENE_DAILY = [
    { id: 'daily-1', text: 'Shower or wash' },
    { id: 'daily-2', text: 'Brush teeth, morning and evening' },
    { id: 'daily-3', text: 'Deodorant' },
    { id: 'daily-4', text: 'Fresh clothes' },
  ];
  const HYGIENE_WEEKLY = [
    { id: 'weekly-1', text: 'Trim nails' },
    { id: 'weekly-2', text: 'Change bed sheets' },
    { id: 'weekly-3', text: 'Clean razor or trimmer' },
    { id: 'weekly-4', text: 'Wash comb or brush' },
  ];

  // Fashion toolkit. A wardrobe gallery, an outfit builder for different
  // occasions and a saved-outfits collection. Every garment is user-entered;
  // nothing is uploaded, searched or bought.
  const FASHION_NAME_MAX = 60;
  const FASHION_NOTE_MAX = 200;
  const FASHION_COLOUR_MAX = 30;
  const FASHION_CATEGORIES = [
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'outerwear', label: 'Outerwear' },
    { value: 'shoes', label: 'Shoes' },
    { value: 'accessory', label: 'Accessory' },
    { value: 'other', label: 'Other' },
  ];
  const FASHION_OCCASIONS = [
    { value: 'everyday', label: 'Everyday' },
    { value: 'work', label: 'Work' },
    { value: 'smart', label: 'Smart casual' },
    { value: 'formal', label: 'Formal' },
    { value: 'active', label: 'Active' },
    { value: 'other', label: 'Other' },
  ];

  // Puberty notebook. A general-education glossary, a vetted reading list and
  // a private questions list. No treatment advice, prescriptions or hormone
  // guidance is generated or stored here.
  const PUBERTY_TERM_MAX = 60;
  const PUBERTY_DEFINITION_MAX = 320;
  const PUBERTY_RESOURCE_TITLE_MAX = 100;
  const PUBERTY_RESOURCE_PUBLISHER_MAX = 80;
  const PUBERTY_RESOURCE_URL_MAX = 500;
  const PUBERTY_RESOURCE_NOTE_MAX = 200;
  const PUBERTY_QUESTION_MAX = 240;
  const PUBERTY_NOTE_MAX = 300;
  const PUBERTY_PROFESSIONALS = [
    { value: 'gp', label: 'GP or doctor' },
    { value: 'pharmacist', label: 'Pharmacist' },
    { value: 'nurse', label: 'Nurse' },
    { value: 'counsellor', label: 'Counsellor or therapist' },
    { value: 'other', label: 'Other trusted professional' },
  ];
  const PUBERTY_QUESTION_STATUSES = [
    { value: 'open', label: 'Open' },
    { value: 'asked', label: 'Asked' },
    { value: 'answered', label: 'Answered' },
  ];
  const PUBERTY_STARTER_TERMS = [
    { id: 'puberty-term-puberty', term: 'Puberty', definition: 'The stage of life when the body matures from a child to an adult. It usually takes several years and follows its own timing.' },
    { id: 'puberty-term-hormone', term: 'Hormone', definition: 'A chemical messenger the body makes. During puberty, changing hormone levels signal growth and other body changes.' },
    { id: 'puberty-term-growth-spurt', term: 'Growth spurt', definition: 'A period of faster height growth. It often happens early in puberty, and its timing varies widely.' },
    { id: 'puberty-term-body-hair', term: 'Body hair', definition: 'Hair that becomes thicker or appears in new places during puberty, such as under the arms, on the legs or on the face.' },
    { id: 'puberty-term-voice-change', term: 'Voice change', definition: 'The voice box grows and the voice becomes deeper. It can sound unsteady while the change is happening.' },
    { id: 'puberty-term-acne', term: 'Acne', definition: 'Blocked pores that can become red or inflamed. It is common during puberty; a GP or pharmacist can discuss persistent or painful acne.' },
    { id: 'puberty-term-body-odour', term: 'Body odour', definition: 'A change in how sweat smells, caused by more active sweat glands during puberty.' },
    { id: 'puberty-term-nocturnal-emission', term: 'Nocturnal emission', definition: 'Ejaculation during sleep, sometimes called a wet dream. It can happen during puberty and is not a sign of a problem.' },
    { id: 'puberty-term-menstruation', term: 'Menstruation', definition: 'The monthly shedding of the lining of the uterus. It usually begins during puberty and varies between people.' },
    { id: 'puberty-term-mood-changes', term: 'Mood changes', definition: 'Shifts in emotion that can feel stronger during puberty. Ongoing low mood or anxiety is worth discussing with a trusted adult or health professional.' },
    { id: 'puberty-term-consent', term: 'Consent', definition: 'Agreeing to something freely, without pressure, and knowing you can change your mind. It applies to relationships and to sharing private information.' },
    { id: 'puberty-term-privacy', term: 'Privacy', definition: 'Control over who can see your information, questions and body. You choose what to share and when.' },
  ];
  const PUBERTY_STARTER_RESOURCES = [
    { id: 'puberty-resource-nhs', title: 'Puberty', publisher: 'NHS', url: 'https://www.nhs.uk/conditions/puberty/', note: 'Public health overview of stages, signs and when to ask for help.', read: false },
    { id: 'puberty-resource-kidshealth', title: 'Puberty', publisher: 'Nemours KidsHealth', url: 'https://kidshealth.org/en/teens/puberty.html', note: 'Teen-friendly explanations of body changes and emotional shifts.', read: false },
    { id: 'puberty-resource-medlineplus', title: 'Puberty', publisher: 'MedlinePlus', url: 'https://medlineplus.gov/puberty.html', note: 'US National Library of Medicine overview with reliable further reading.', read: false },
    { id: 'puberty-resource-healthnavigator', title: 'Puberty', publisher: 'Health Navigator NZ', url: 'https://www.healthnavigator.org.nz/health-a-z/p/puberty/', note: 'New Zealand health information written for local readers.', read: false },
    { id: 'puberty-resource-who', title: 'Adolescent health', publisher: 'World Health Organization', url: 'https://www.who.int/health-topics/adolescent-health', note: 'Global public-health overview of adolescent development and wellbeing.', read: false },
  ];

  // Pharmacology reference organizer. A class-notes library, a plain-language
  // glossary and general questions for a clinician. The organizer stores study
  // notes only: it does not recommend or record doses, schedules, prescriptions,
  // stacks, self-treatment or private clinical data. Source links are curated,
  // link-only and never loaded or tracked by this app.
  const PHARMACOLOGY_NOTE_TITLE_MAX = 100;
  const PHARMACOLOGY_NOTE_BODY_MAX = 1600;
  const PHARMACOLOGY_TERM_MAX = 60;
  const PHARMACOLOGY_DEFINITION_MAX = 320;
  const PHARMACOLOGY_QUESTION_MAX = 240;
  const PHARMACOLOGY_QUESTION_NOTE_MAX = 300;
  const PHARMACOLOGY_PROFESSIONALS = [
    { value: 'gp', label: 'GP or doctor' },
    { value: 'pharmacist', label: 'Pharmacist' },
    { value: 'nurse', label: 'Nurse' },
    { value: 'specialist', label: 'Specialist clinician' },
  ];
  const PHARMACOLOGY_QUESTION_STATUSES = [
    { value: 'open', label: 'Open' },
    { value: 'asked', label: 'Asked' },
    { value: 'answered', label: 'Answered' },
  ];
  const PHARMACOLOGY_SCOPE_MESSAGE = 'This organizer keeps general study notes only. It does not record doses, schedules, prescriptions, stacks or self-treatment plans. Remove the dose or personal treatment detail.';
  const PHARMACOLOGY_SCOPE_PATTERNS = [
    /\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|μg|g|ml|l|iu|units?)\b/i,
    /\b(?:once|twice|three|four)\s+(?:a|per)\s+day\b/i,
    /\b\d+\s*(?:x|times)\s+(?:a|per)\s+day\b/i,
    /\bevery\s+\d+\s*(?:hours?|hrs?|h)\b/i,
    /\b(?:my|the)\s+(?:dose|dosage|prescription|medication|schedule|stack)\b/i,
    /\b(?:i\s+take|take\s+\d|self[- ]treat|stack(?:ing)?)\b/i,
    /\bhow\s+(?:much|often)\s+(?:should|do|can)\s+i\s+(?:take|use)\b/i,
  ];
  const PHARMACOLOGY_STARTER_TERMS = [
    { id: 'pharmacology-term-pharmacology', term: 'Pharmacology', definition: 'The study of how medicines and other substances interact with the body.' },
    { id: 'pharmacology-term-pharmacokinetics', term: 'Pharmacokinetics', definition: 'How a substance moves through the body over time: absorption, distribution, metabolism and excretion.' },
    { id: 'pharmacology-term-pharmacodynamics', term: 'Pharmacodynamics', definition: 'What a substance does to the body and how its effects are produced.' },
    { id: 'pharmacology-term-active-ingredient', term: 'Active ingredient', definition: 'The part of a product that is intended to have the effect.' },
    { id: 'pharmacology-term-excipient', term: 'Excipient', definition: 'An inactive ingredient used to make a medicine stable, absorbable or easier to take.' },
    { id: 'pharmacology-term-bioavailability', term: 'Bioavailability', definition: 'The proportion of a substance that reaches the bloodstream after it is taken.' },
    { id: 'pharmacology-term-half-life', term: 'Half-life', definition: 'The time it takes for the amount of a substance in the body to reduce by half.' },
    { id: 'pharmacology-term-metabolism', term: 'Metabolism', definition: 'The body\'s processing of substances, often in the liver, into forms it can use or remove.' },
    { id: 'pharmacology-term-adverse-effect', term: 'Adverse effect', definition: 'An unwanted effect that can happen alongside the intended effect of a medicine.' },
    { id: 'pharmacology-term-contraindication', term: 'Contraindication', definition: 'A situation in which a particular medicine or approach should not be used.' },
    { id: 'pharmacology-term-tolerance', term: 'Tolerance', definition: 'A reduced response to a substance after repeated exposure.' },
    { id: 'pharmacology-term-withdrawal', term: 'Withdrawal', definition: 'Effects that can happen when a substance is stopped or reduced after regular use.' },
  ];
  const PHARMACOLOGY_STARTER_SOURCES = [
    { id: 'pharmacology-source-nhs', title: 'Medicines', publisher: 'NHS', url: 'https://www.nhs.uk/medicines/', note: 'Public information on medicines and what to ask a pharmacist.' },
    { id: 'pharmacology-source-medlineplus', title: 'Drug information', publisher: 'MedlinePlus', url: 'https://medlineplus.gov/druginformation.html', note: 'US National Library of Medicine consumer information on drugs, herbs and supplements.' },
    { id: 'pharmacology-source-healthnavigator', title: 'Medicines', publisher: 'Health Navigator NZ', url: 'https://www.healthnavigator.org.nz/medicines/', note: 'New Zealand medicines information written for local readers.' },
    { id: 'pharmacology-source-who', title: 'Medicines', publisher: 'World Health Organization', url: 'https://www.who.int/health-topics/medicines', note: 'Global public-health overview of medicines, access and safety.' },
    { id: 'pharmacology-source-fda', title: 'Drugs', publisher: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/drugs', note: 'Regulator information on drug review, safety and approvals.' },
  ];

  // Endocrinology study toolkit. A searchable general-physiology glossary, a
  // sourced concept-only flashcard deck and general educational questions for a
  // qualified clinician. It stores study notes only: no personal health details,
  // diagnosis, test interpretation, medication advice, hormone manipulation or
  // treatment protocols. Source links are curated, link-only and never loaded or
  // tracked by this app.
  const ENDOCRINOLOGY_TERM_MAX = 60;
  const ENDOCRINOLOGY_DEFINITION_MAX = 320;
  const ENDOCRINOLOGY_QUESTION_MAX = 240;
  const ENDOCRINOLOGY_QUESTION_NOTE_MAX = 300;
  const ENDOCRINOLOGY_PROFESSIONALS = [
    { value: 'gp', label: 'GP or doctor' },
    { value: 'pharmacist', label: 'Pharmacist' },
    { value: 'nurse', label: 'Nurse' },
    { value: 'specialist', label: 'Specialist clinician' },
  ];
  const ENDOCRINOLOGY_QUESTION_STATUSES = [
    { value: 'open', label: 'Open' },
    { value: 'asked', label: 'Asked' },
    { value: 'answered', label: 'Answered' },
  ];
  const ENDOCRINOLOGY_SCOPE_MESSAGE = 'This notebook keeps general study questions only. It does not record doses, personal test results, diagnoses, hormone treatment or a treatment plan. Remove the personal or treatment detail.';
  const ENDOCRINOLOGY_SCOPE_PATTERNS = [
    /\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|μg|g|ml|l|iu|units?)\b/i,
    /\bmy\s+(?:\w+\s+){0,2}(?:dose|dosage|results?|levels?|diagnosis|test results?|treatment plan)\b/i,
    /\b(?:the|this)\s+(?:dose|dosage|test results?|treatment plan)\b/i,
    /\binterpret\s+(?:my|these|this)\b/i,
    /\b(?:diagnose|diagnosis)\s+(?:my|me|this)\b/i,
    /\b(?:what|which)\s+dose\b/i,
    /\b(?:should|can|do)\s+i\s+(?:take|start|stop|increase|decrease|change)\b/i,
    /\bhow\s+(?:much|often)\s+should\s+i\s+take\b/i,
    /\b(?:treatment|dosing)\s+plan\b/i,
    /\b(?:hormone|steroid|testosterone|estrogen)\s+(?:therapy|treatment|cycle|protocol|dose)\b/i,
  ];
  const ENDOCRINOLOGY_STARTER_TERMS = [
    { id: 'endocrinology-term-endocrinology', term: 'Endocrinology', definition: 'The study of hormones, the glands that make them and how the endocrine system regulates body functions.' },
    { id: 'endocrinology-term-hormone', term: 'Hormone', definition: 'A chemical messenger released into the bloodstream that acts on target cells in another part of the body.' },
    { id: 'endocrinology-term-endocrine-gland', term: 'Endocrine gland', definition: 'A ductless gland that releases hormones into the bloodstream rather than through a duct.' },
    { id: 'endocrinology-term-target-cell', term: 'Target cell', definition: 'A cell that has receptors for a particular hormone and can respond to it.' },
    { id: 'endocrinology-term-receptor', term: 'Receptor', definition: 'A protein that binds a hormone and starts a response inside the cell.' },
    { id: 'endocrinology-term-negative-feedback', term: 'Negative feedback', definition: 'A response that reduces the original stimulus, keeping a hormone level within a working range.' },
    { id: 'endocrinology-term-positive-feedback', term: 'Positive feedback', definition: 'A response that increases the original stimulus until a specific endpoint stops the loop.' },
    { id: 'endocrinology-term-homeostasis', term: 'Homeostasis', definition: 'The ability of the body to keep internal conditions within a working range.' },
    { id: 'endocrinology-term-hypothalamus', term: 'Hypothalamus', definition: 'A brain region that links the nervous and endocrine systems and releases hormones that control the pituitary gland.' },
    { id: 'endocrinology-term-pituitary', term: 'Pituitary gland', definition: 'A small gland below the hypothalamus that releases tropic hormones acting on other endocrine glands.' },
    { id: 'endocrinology-term-tropic-hormone', term: 'Tropic hormone', definition: 'A hormone that stimulates another endocrine gland to release its own hormone.' },
    { id: 'endocrinology-term-second-messenger', term: 'Second messenger', definition: 'A signalling molecule inside a cell that relays the signal from a hormone receptor to the response machinery.' },
  ];
  const ENDOCRINOLOGY_STARTER_SOURCES = [
    { id: 'endocrinology-source-medlineplus', title: 'Hormones', publisher: 'MedlinePlus', url: 'https://medlineplus.gov/hormones.html', note: 'US National Library of Medicine overview of hormones and endocrine glands.' },
    { id: 'endocrinology-source-yourhormones', title: 'Hormones', publisher: 'You and Your Hormones', url: 'https://www.yourhormones.info/hormones/', note: 'Plain-language hormone and endocrine physiology from the Society for Endocrinology.' },
    { id: 'endocrinology-source-openstax', title: 'An Overview of the Endocrine System', publisher: 'OpenStax Anatomy and Physiology 2e', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/17-1-an-overview-of-the-endocrine-system', note: 'Open textbook chapter on endocrine signalling, organs and homeostasis.' },
    { id: 'endocrinology-source-niddk', title: 'Endocrine Diseases', publisher: 'NIDDK', url: 'https://www.niddk.nih.gov/health-information/endocrine-diseases', note: 'US National Institutes of Health overview of the endocrine system and its glands.' },
    { id: 'endocrinology-source-endocrine', title: 'Hormones and Endocrine Function', publisher: 'Endocrine Society', url: 'https://www.endocrine.org/patient-engagement/endocrine-library/hormones-and-endocrine-function', note: 'Patient-education overview from a professional endocrinology society.' },
  ];
  const ENDOCRINOLOGY_STARTER_CARDS = [
    {
      id: 'endocrinology-card-hormone',
      prompt: 'What is a hormone, and how does it reach its target?',
      answer: 'A hormone is a chemical messenger made by specialist cells, usually in an endocrine gland. It is released into the bloodstream and travels to distant tissues or organs, where it acts on cells that can respond to it.',
      source: 'endocrinology-source-medlineplus',
    },
    {
      id: 'endocrinology-card-signalling',
      prompt: 'How does endocrine signalling differ from nervous signalling?',
      answer: 'Nervous signalling is fast and local at synapses. Endocrine signalling is slower and travels through the blood to distant targets. Both systems coordinate body functions and help maintain homeostasis.',
      source: 'endocrinology-source-openstax',
    },
    {
      id: 'endocrinology-card-receptor',
      prompt: 'Why does a hormone affect some cells but not others?',
      answer: 'A cell responds only if it has a receptor that the hormone can bind. Receptor binding starts the response, so target cells are defined by their receptors rather than by contact with blood alone.',
      source: 'endocrinology-source-yourhormones',
    },
    {
      id: 'endocrinology-card-negative-feedback',
      prompt: 'What does negative feedback do to the signal that started it?',
      answer: 'Negative feedback reduces the original stimulus. A rise in a hormone or its effect triggers a response that lowers it again, keeping the level within a working range.',
      source: 'endocrinology-source-openstax',
    },
    {
      id: 'endocrinology-card-positive-feedback',
      prompt: 'How does a positive-feedback loop end?',
      answer: 'Positive feedback increases the original stimulus. It runs until a specific endpoint stops the loop, such as the completion of labour, rather than settling at a stable level.',
      source: 'endocrinology-source-openstax',
    },
    {
      id: 'endocrinology-card-axis',
      prompt: 'What is the job of a releasing hormone from the hypothalamus?',
      answer: 'The hypothalamus releases hormones that reach the anterior pituitary and control its release of tropic hormones. Those tropic hormones then act on other endocrine glands.',
      source: 'endocrinology-source-openstax',
    },
    {
      id: 'endocrinology-card-tropic',
      prompt: 'What makes a hormone tropic?',
      answer: 'A tropic hormone stimulates another endocrine gland to grow or release its own hormone. It acts on a gland, not directly on the final target tissue.',
      source: 'endocrinology-source-niddk',
    },
    {
      id: 'endocrinology-card-solubility',
      prompt: 'Where do water-soluble and lipid-soluble hormones usually bind?',
      answer: 'Water-soluble hormones usually bind receptors on the cell surface and act through second messengers. Lipid-soluble hormones can cross the plasma membrane and bind receptors inside the cell, often changing gene transcription.',
      source: 'endocrinology-source-openstax',
    },
    {
      id: 'endocrinology-card-second-messenger',
      prompt: 'What does a second messenger do?',
      answer: 'A second messenger carries a signal from a hormone receptor inside the cell to the machinery that produces the response. cAMP is a common example in many signalling pathways.',
      source: 'endocrinology-source-openstax',
    },
    {
      id: 'endocrinology-card-regulation',
      prompt: 'What happens to receptors when hormone exposure changes over time?',
      answer: 'Target cells can adjust receptor number or sensitivity. Up-regulation increases responsiveness, while down-regulation reduces it after prolonged exposure to a high hormone level.',
      source: 'endocrinology-source-endocrine',
    },
  ];

  // NTMaxing & Charisma toolkit. A dated conversation-practice planner, a
  // private reflection journal and a weekly confidence habit checklist.
  // Each week's checklist is stored under that week's Monday date, so weeks
  // never overwrite each other. No course content is copied here; every entry
  // is the user's own. Nothing is posted, uploaded, scored or shared.
  const CHARISMA_CONTEXT_MAX = 160;
  const CHARISMA_OPENER_MAX = 280;
  const CHARISMA_JOURNAL_MAX = 1200;
  const CHARISMA_HABITS = [
    { key: 'greet', label: 'Greeted someone first' },
    { key: 'question', label: 'Asked an open question and listened to the answer' },
    { key: 'pace', label: 'Spoke at a steady, clear pace' },
    { key: 'posture', label: 'Kept an open posture and relaxed eye contact' },
    { key: 'reflect', label: 'Reflected on one conversation' },
  ];

  // Debloating wellbeing journal toolkit. A dated comfort and hydration
  // journal, a routine calendar with independent day checkoffs and one
  // editable reflection per week (stored under that week's Monday date).
  // Qualitative only: no targets, scores, numbers or medical guidance.
  const DEBLOAT_COMFORT_MAX = 600;
  const DEBLOAT_HYDRATION_MAX = 600;
  const DEBLOAT_REFLECTION_MAX = 1200;
  const DEBLOAT_ROUTINE = [
    { key: 'stretch', label: 'Gentle morning stretch' },
    { key: 'meals', label: 'Sat down for regular meals' },
    { key: 'water', label: 'Sipped water through the day' },
    { key: 'move', label: 'Short walk or light movement' },
    { key: 'pause', label: 'Took a slow breathing pause' },
    { key: 'winddown', label: 'Unhurried wind-down before bed' },
  ];

  // Class 14 claim and evidence worksheet. A private claim-and-source board
  // with at least two independently editable sources per claim, four
  // independent evidence-quality questions and a list of questions for a
  // qualified professional. Notes only: no verdicts, scores, instructions,
  // treatment advice or external calls.
  const EVIDENCE_CLAIM_MAX = 240;
  const EVIDENCE_SOURCE_NAME_MAX = 100;
  const EVIDENCE_SOURCE_NOTE_MAX = 400;
  const EVIDENCE_QUESTION_MAX = 240;
  const EVIDENCE_QUESTION_NOTE_MAX = 300;
  const EVIDENCE_CHECKLIST = [
    { key: 'credibility', label: 'Source credibility', question: 'Who wrote or funded each source, and what expertise or interest do they have?' },
    { key: 'strength', label: 'Strength of evidence', question: 'What kind of evidence is offered — a study, a summary, an anecdote or an opinion — and how directly does it address the claim?' },
    { key: 'conflicts', label: 'Conflicts and limitations', question: 'Do the sources disagree, leave out limitations, or have a financial or other interest in the outcome?' },
    { key: 'uncertainty', label: 'Uncertainty', question: 'What remains unknown or uncertain, and what evidence would help settle it?' },
  ];
  const EVIDENCE_PROFESSIONALS = [
    { value: 'gp', label: 'GP or doctor' },
    { value: 'dentist', label: 'Dentist or orthodontist' },
    { value: 'physio', label: 'Physiotherapist' },
    { value: 'specialist', label: 'Specialist clinician' },
    { value: 'pharmacist', label: 'Pharmacist' },
  ];
  const EVIDENCE_QUESTION_STATUSES = [
    { value: 'open', label: 'Open' },
    { value: 'asked', label: 'Asked' },
    { value: 'answered', label: 'Answered' },
  ];
  const EVIDENCE_SCOPE_MESSAGE = 'This worksheet records neutral claim notes only. Remove instructions, doses or health advice.';
  const EVIDENCE_SCOPE_PATTERNS = [
    /\bhow\s+to\s+(?:use|apply|wear|fit|insert|turn|adjust|do|push|pull|press|stretch|massage|manipulate)\b/i,
    /\b(?:use|apply|wear|insert|turn|adjust)\s+(?:the\s+|a\s+|an\s+|your\s+)?(?:palate\s+expander|expander|appliance|device|brace|splint|aligner)\b/i,
    /\b(?:turn|adjust)\s+the\s+key\b/i,
    /\b(?:push|press|pull|stretch|massage|manipulate)\s+(?:on\s+)?(?:your|the)\s+(?:palate|jaw|face|skull|maxilla|mandible|teeth|nose)\b/i,
    /\b(?:prescrib(?:e|ed|ing)|prescription|dosage|dose)\b/i,
    /\b\d+(?:\.\d+)?\s*(?:mg|mcg|µg|μg|g|ml|l|iu|units?)\b/i,
    /\b(?:treatment|health)\s+(?:plan|recommendation|recommendations|protocol)\b/i,
    /\b(?:you|i)\s+should\s+(?:take|use|apply|wear|do|try|stop|start|increase|decrease)\b/i,
    /\b(?:cure[sd]?|reverse[sd]?|fix(?:es|ed)?)\s+(?:your\s+)?(?:recessed|small|weak|jaw|chin|face|palate|bone)s?\b/i,
    /\b(?:medical|health|attractiveness)\s+(?:score|scores|rating)\b/i,
  ];

  const PRIORITY_ACTIONS = {
    skin: { title: 'Gentle evening cleanse', why: 'A small skin routine is easier to repeat than a long one.' },
    hair: { title: 'Wash and condition twice a week', why: 'A simple wash routine keeps hair looking deliberate.' },
    grooming: { title: 'Five-minute grooming tidy-up', why: 'Clean edges and tidy nails read as put together.' },
    style: { title: 'Lay out one clean outfit the night before', why: 'Removing the morning decision makes style easier.' },
    sleep: { title: 'Set a consistent lights-out time', why: 'A regular sleep window supports how you look and feel.' },
    posture: { title: 'Two-minute shoulder reset', why: 'Shoulders back and screen at eye level can change how clothes sit.' },
    fitness: { title: 'Ten-minute walk at a steady pace', why: 'Short daily movement is easier to keep than a big session.' },
    confidence: { title: 'One small appearance win before leaving', why: 'A tidy detail you control can steady the rest of the day.' },
  };

  // Fixed sample analysis. Synthetic illustration only — no real photo, no model.
  const SAMPLE_FOCUS = [
    {
      key: 'skin',
      name: 'Skin shine and texture',
      visible: 'Some shine is visible through the T-zone in this synthetic sample. Lighting can exaggerate both shine and texture.',
      why: 'Oiliness can make skin texture look uneven under bright light.',
      action: 'Cleanse gently at night and use a light moisturiser in the morning.',
      actionShort: 'Gentle evening cleanse + morning moisturiser',
      pro: 'Ask a pharmacist if shine comes with redness, flaking or pain.',
      proType: 'Pharmacist',
    },
    {
      key: 'hair',
      name: 'Hair shape',
      visible: 'The sample hair looks flat at the crown. Camera angle and lighting can affect how much volume is visible.',
      why: 'Hair that sits flat can make the overall shape look less defined.',
      action: 'Wash and condition twice a week, then dry at the roots for a little lift.',
      actionShort: 'Wash, condition and dry at the roots',
      pro: 'A barber can suggest a cut that adds shape without daily styling.',
      proType: 'Barber',
    },
    {
      key: 'brows',
      name: 'Brow tidy',
      visible: 'The sample brows look slightly uneven. This may be the angle rather than the brows themselves.',
      why: 'Tidy brows frame the eyes without needing a full routine.',
      action: 'Brush brows upward with a spoolie and trim only obvious strays.',
      actionShort: 'Brush brows and trim obvious strays',
      pro: 'A brow professional or barber can tidy the shape.',
      proType: 'Brow professional',
    },
    {
      key: 'grooming',
      name: 'Beard and neckline',
      visible: 'The sample jawline shows light stubble and a soft neckline. Shadow and angle can hide definition.',
      why: 'A clean neckline makes stubble look intentional rather than untidy.',
      action: 'Trim edges weekly and keep the neckline tidy.',
      actionShort: 'Weekly neckline and edge tidy',
      pro: 'A barber can set a neckline you can follow at home.',
      proType: 'Barber',
    },
    {
      key: 'posture',
      name: 'Posture',
      visible: 'The shoulders sit slightly forward in this illustration. A camera angle can create the same impression.',
      why: 'Posture changes how clothes hang and how you carry yourself.',
      action: 'Set a two-minute daily reminder to roll shoulders back and raise your screen.',
      actionShort: 'Two-minute shoulder reset',
      pro: 'See a physiotherapist if posture change comes with pain or numbness.',
      proType: 'Physiotherapist',
    },
  ];

  const GUIDE_QUESTIONS = [
    { id: 'missed', q: 'I missed a few days — is my plan ruined?' },
    { id: 'face', q: 'What is Face Check allowed to comment on?' },
    { id: 'products', q: 'How do products work in this demo?' },
    { id: 'data', q: 'What data does the demo share?' },
    { id: 'professional', q: 'When should I see a professional?' },
    { id: 'under18', q: 'What changes under 18?' },
  ];

  const FOCUS_TIME = { '18+': 'adult', under18: 'under 18', unknown: 'age unknown' };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let storageOk = probeStorage();
  let state = loadState();
  let hygiene = loadHygiene();
  let fashion = loadFashion();
  let puberty = loadPuberty();
  let pharmacology = loadPharmacology();
  let endocrinology = loadEndocrinology();
  let charisma = loadCharisma();
  let debloating = loadDebloating();
  let evidence = loadEvidence();
  let endoFlashIndex = 0;
  let endoFlashRevealed = false;
  let endoTermQuery = '';
  let currentView = 'today';
  let setupConsent = false;
  let faceFailure = false;
  let guideSelection = null;
  let confirmDelete = false;
  let toastTimer = null;

  function defaultState() {
    return {
      version: 1,
      setup: {
        completed: false,
        step: 1,
        ageBand: null,
        priorities: [],
        budget: '',
        noCost: false,
        city: '',
        minutes: 10,
        bestTime: 'evening',
        timezone: detectTimezone(),
      },
      settings: { units: 'metric', aiConsent: false },
      face: { results: null, samplePhoto: false, analysedAt: null, skippedAt: null },
      plan: { status: 'none', actions: [], createdAt: null, confirmedAt: null },
      completions: {},
      checkins: [],
      hair: {
        routine: defaultHairRoutine(),
        products: [],
        checkins: [],
      },
      diet: {
        board: defaultDietBoard(),
        hydration: [],
        shopping: [],
      },
      training: {
        schedule: defaultTrainingSchedule(),
        sessions: [],
      },
      skincare: {
        routine: defaultSkincareRoutine(),
        checks: {},
        products: [],
      },
      habits: { days: {}, reflections: {} },
      sampleProfile: false,
    };
  }

  function detectTimezone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Pacific/Auckland'; }
    catch (e) { return 'Pacific/Auckland'; }
  }

  function probeStorage() {
    try {
      const k = '__ascensionPalProbe__';
      localStorage.setItem(k, '1');
      const v = localStorage.getItem(k) === '1';
      localStorage.removeItem(k);
      return v;
    } catch (e) { return false; }
  }

  function loadState() {
    const base = defaultState();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        ...base,
        ...parsed,
        setup: { ...base.setup, ...(parsed.setup || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        face: { ...base.face, ...(parsed.face || {}) },
        plan: {
          ...base.plan,
          ...(parsed.plan || {}),
          actions: Array.isArray(parsed.plan && parsed.plan.actions) ? parsed.plan.actions : [],
        },
        completions: parsed.completions && typeof parsed.completions === 'object' ? parsed.completions : {},
        checkins: Array.isArray(parsed.checkins) ? parsed.checkins : [],
        hair: {
          routine: normalizeHairRoutine(parsed.hair && parsed.hair.routine),
          products: (parsed.hair && Array.isArray(parsed.hair.products) ? parsed.hair.products : [])
            .filter((p) => p && typeof p === 'object'),
          checkins: (parsed.hair && Array.isArray(parsed.hair.checkins) ? parsed.hair.checkins : [])
            .filter((c) => c && typeof c === 'object'),
        },
        diet: {
          board: normalizeDietBoard(parsed.diet && parsed.diet.board),
          hydration: normalizeDietHydration(parsed.diet && parsed.diet.hydration),
          shopping: normalizeDietShopping(parsed.diet && parsed.diet.shopping),
        },
        training: {
          schedule: normalizeTrainingSchedule(parsed.training && parsed.training.schedule),
          sessions: normalizeTrainingSessions(parsed.training && parsed.training.sessions),
        },
        skincare: {
          routine: normalizeSkincareRoutine(parsed.skincare && parsed.skincare.routine),
          checks: normalizeSkincareChecks(parsed.skincare && parsed.skincare.checks),
          products: normalizeSkincareProducts(parsed.skincare && parsed.skincare.products),
        },
        habits: loadHabitEntries(parsed.habits),
      };
    } catch (e) { return base; }
  }

  function save() {
    if (!storageOk) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function saveHygiene() {
    if (!storageOk) return;
    try { localStorage.setItem(HYGIENE_KEY, JSON.stringify(hygiene)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function saveFashion() {
    if (!storageOk) return;
    try { localStorage.setItem(FASHION_KEY, JSON.stringify(fashion)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function savePuberty() {
    if (!storageOk) return;
    try { localStorage.setItem(PUBERTY_KEY, JSON.stringify(puberty)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function savePharmacology() {
    if (!storageOk) return;
    try { localStorage.setItem(PHARMACOLOGY_KEY, JSON.stringify(pharmacology)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function saveEndocrinology() {
    if (!storageOk) return;
    try { localStorage.setItem(ENDOCRINOLOGY_KEY, JSON.stringify(endocrinology)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function saveCharisma() {
    if (!storageOk) return;
    try { localStorage.setItem(CHARISMA_KEY, JSON.stringify(charisma)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function saveDebloating() {
    if (!storageOk) return;
    try { localStorage.setItem(DEBLOAT_KEY, JSON.stringify(debloating)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function saveEvidence() {
    if (!storageOk) return;
    try { localStorage.setItem(EVIDENCE_KEY, JSON.stringify(evidence)); }
    catch (e) {
      storageOk = false;
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function todayISO() {
    const tz = state.setup.timezone;
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
      }).format(new Date());
    } catch (e) {
      const d = new Date();
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
  }

  function addDaysISO(iso, n) {
    const d = new Date(`${iso}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function formatLong(iso) {
    try {
      return new Intl.DateTimeFormat('en-NZ', {
        weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
      }).format(new Date(`${iso}T12:00:00Z`));
    } catch (e) { return iso; }
  }

  function formatShort(iso) {
    try {
      return new Intl.DateTimeFormat('en-NZ', {
        day: 'numeric', month: 'short', timeZone: 'UTC',
      }).format(new Date(`${iso}T12:00:00Z`));
    } catch (e) { return iso; }
  }

  function weekdayShort(iso) {
    try {
      return new Intl.DateTimeFormat('en-NZ', { weekday: 'short', timeZone: 'UTC' })
        .format(new Date(`${iso}T12:00:00Z`));
    } catch (e) { return ''; }
  }

  function mondayOf(iso) {
    const d = new Date(`${iso}T12:00:00Z`);
    const day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day);
    return d.toISOString().slice(0, 10);
  }

  function uid(prefix = 'id') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function hasCompletionDate(date) {
    return Array.isArray(state.completions[date]) && state.completions[date].length > 0;
  }

  function isDoneToday(id) {
    const arr = state.completions[todayISO()] || [];
    return arr.includes(id);
  }

  function savedDateCount(days) {
    const start = addDaysISO(todayISO(), -(days - 1));
    return Object.keys(state.completions).filter((d) => d >= start && d <= todayISO() && hasCompletionDate(d)).length;
  }

  function currentStreak() {
    let cursor = todayISO();
    if (!hasCompletionDate(cursor)) cursor = addDaysISO(cursor, -1);
    let count = 0;
    while (hasCompletionDate(cursor)) {
      count += 1;
      cursor = addDaysISO(cursor, -1);
    }
    return count;
  }

  function activeActions() {
    return state.plan.actions.filter((a) => a.status === 'active');
  }

  function nonArchivedCount() {
    return state.plan.actions.filter((a) => a.status !== 'archived').length;
  }

  function canUseFaceCheck() {
    return state.setup.ageBand === '18+';
  }

  function isUnder18() {
    return state.setup.ageBand === 'under18';
  }

  /* ---------- View switching ---------- */

  function showView(name, options = {}) {
    if (!VIEW_TITLES[name]) name = 'today';
    currentView = name;
    $$('.view').forEach((v) => { v.hidden = v.id !== `view-${name}`; });
    const title = $('#app-title');
    if (title) title.textContent = VIEW_TITLES[name];
    $$('.tab').forEach((tab) => {
      if (TAB_VIEWS.includes(name) && tab.dataset.view === name) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    renderCurrent();
    if (name === 'setup') showSetupStep(Number(state.setup.step) || 1, { save: false });
    if (options.focus !== false) {
      const main = $('#main');
      if (main) main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function renderCurrent() {
    const focusKey = document.activeElement && document.activeElement.dataset
      ? document.activeElement.dataset.focusKey : null;
    if (currentView === 'today') renderToday();
    else if (currentView === 'face') renderFace();
    else if (currentView === 'plan') renderPlan();
    else if (currentView === 'progress') renderProgress();
    else if (currentView === 'guide') renderGuide();
    else if (currentView === 'products') renderProducts();
    else if (currentView === 'settings') renderSettings();
    else if (currentView === 'setup') showSetupStep(Number(state.setup.step) || 1, { save: false });
    if (focusKey) {
      const target = document.querySelector(`[data-focus-key="${focusKey}"]`);
      if (target) target.focus({ preventScroll: true });
      else {
        const main = $('#main');
        if (main) main.focus({ preventScroll: true });
      }
    }
  }

  function focusToolkitSection(sectionId) {
    showView('plan');
    const section = document.getElementById(sectionId);
    if (!section) return;
    const strip = document.getElementById('demo-strip');
    const offset = (strip ? strip.offsetHeight : 0) + 8;
    window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
    const heading = section.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }

  function applyDeepLink() {
    const target = String(location.hash || '').replace('#', '').toLowerCase();
    if (target === 'anti-aging' || target === 'antiaging' || target === 'habits') {
      if (!state.setup.completed) return;
      focusToolkitSection('habit-dashboard');
    } else if (target === 'pharmacology' || target === 'pharm') {
      if (!state.setup.completed) return;
      focusToolkitSection('pharmacology-toolkit');
    } else if (target === 'endocrinology' || target === 'endocrine' || target === 'endo') {
      if (!state.setup.completed) return;
      focusToolkitSection('endocrinology-toolkit');
    } else if (target === 'charisma' || target === 'ntmaxing' || target === 'ntmaxing-charisma') {
      if (!state.setup.completed) return;
      focusToolkitSection('charisma-toolkit');
    } else if (target === 'debloating' || target === 'debloat' || target === 'wellbeing') {
      if (!state.setup.completed) return;
      focusToolkitSection('debloating-toolkit');
    } else if (target === 'evidence' || target === 'claims' || target === 'claim-evidence') {
      if (!state.setup.completed) return;
      focusToolkitSection('evidence-toolkit');
    }
  }

  /* ---------- Setup ---------- */

  function setupStep() {
    return Math.min(4, Math.max(1, Number(state.setup.step) || 1));
  }

  function showSetupStep(step, options = {}) {
    state.setup.step = Math.min(4, Math.max(1, step));
    if (options.save !== false) save();
    $$('.step', $('#setup-form')).forEach((s) => {
      s.hidden = Number(s.dataset.step) !== state.setup.step;
    });
    $('#setup-step-label').textContent = `Step ${state.setup.step} of 4`;
    const progress = $('#setup-progress');
    if (progress) {
      progress.setAttribute('aria-valuenow', String(state.setup.step));
      progress.querySelector('span').style.width = `${state.setup.step * 25}%`;
    }
    $('#setup-back').hidden = state.setup.step === 1;
    $('#setup-skip').hidden = state.setup.step === 4;
    $('#setup-primary').textContent = state.setup.step === 4 ? 'Finish setup' : 'Continue';
    const loadSample = $('#setup-load-sample');
    if (loadSample) loadSample.hidden = !!state.setup.completed;
    clearSetupErrors();
  }

  function clearSetupErrors() {
    $$('.field-error', $('#setup-form')).forEach((el) => { el.hidden = true; el.textContent = ''; });
  }

  function showSetupError(step, message) {
    const el = $(`#setup-error-${step}`);
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function syncSetupFields() {
    const s = state.setup;
    $$('input[name="ageBand"]').forEach((r) => { r.checked = r.value === s.ageBand; });
    $$('input[name="priority"]').forEach((c) => { c.checked = s.priorities.includes(c.value); });
    const budget = $('#budget');
    if (budget) {
      budget.value = s.budget;
      budget.disabled = !!s.noCost;
    }
    const noCost = $('#no-cost');
    if (noCost) noCost.checked = !!s.noCost;
    const city = $('#city');
    if (city) city.value = s.city || '';
    const minutes = $('#minutes');
    if (minutes) minutes.value = s.minutes;
    $$('input[name="bestTime"]').forEach((r) => { r.checked = r.value === s.bestTime; });
    const tz = $('#timezone');
    if (tz) tz.value = s.timezone || '';
    updatePriorityCount();
  }

  function updatePriorityCount() {
    const n = state.setup.priorities.length;
    const el = $('#priority-count');
    if (el) el.textContent = `${n} of 3 selected`;
  }

  function readSetupInputs() {
    const s = state.setup;
    const age = $('input[name="ageBand"]:checked');
    s.ageBand = age ? age.value : null;
    s.priorities = $$('input[name="priority"]:checked').map((c) => c.value).slice(0, 3);
    const budget = $('#budget');
    if (budget) s.budget = budget.value;
    s.noCost = !!($('#no-cost') && $('#no-cost').checked);
    s.city = $('#city') ? $('#city').value.trim() : '';
    s.minutes = $('#minutes') ? Number($('#minutes').value) || 0 : s.minutes;
    const time = $('input[name="bestTime"]:checked');
    s.bestTime = time ? time.value : s.bestTime;
    s.timezone = $('#timezone') ? $('#timezone').value.trim() : s.timezone;
  }

  function validTimezone(tz) {
    if (!tz) return false;
    try {
      new Intl.DateTimeFormat('en-NZ', { timeZone: tz }).format(new Date());
      return true;
    } catch (e) { return false; }
  }

  function setupNext() {
    readSetupInputs();
    const step = setupStep();
    clearSetupErrors();

    if (step === 1 && !state.setup.ageBand) {
      showSetupError(1, 'Choose an age band. If you skip, Face Check stays off.');
      return;
    }
    if (step === 3 && !state.setup.noCost && state.setup.budget === '') {
      showSetupError(3, 'Enter a monthly budget in NZD, or choose no-cost only.');
      return;
    }
    if (step === 3 && state.setup.budget !== '' && Number(state.setup.budget) < 0) {
      showSetupError(3, 'Budget cannot be negative.');
      return;
    }
    if (step === 3 && state.setup.noCost) state.setup.budget = '';
    if (step === 4) {
      if (!(state.setup.minutes >= 5 && state.setup.minutes <= 120)) {
        showSetupError(4, 'Minutes per day must be between 5 and 120.');
        return;
      }
      if (!validTimezone(state.setup.timezone)) {
        showSetupError(4, 'Enter a valid timezone such as Pacific/Auckland.');
        return;
      }
      state.setup.completed = true;
      state.setup.step = 4;
      save();
      showView('today');
      applyDeepLink();
      toast('Setup saved. This demo keeps everything in this browser.');
      return;
    }
    showSetupStep(step + 1);
    syncSetupFields();
  }

  function setupBack() {
    readSetupInputs();
    showSetupStep(setupStep() - 1);
    syncSetupFields();
  }

  function setupSkip() {
    const step = setupStep();
    readSetupInputs();
    if (step === 1) state.setup.ageBand = 'unknown';
    if (step === 2) state.setup.priorities = [];
    if (step === 3) { state.setup.budget = ''; state.setup.noCost = false; state.setup.city = ''; }
    if (step < 4) {
      showSetupStep(step + 1);
      syncSetupFields();
      toast('Skipped. You can change this later in Settings.');
    }
  }

  /* ---------- Today ---------- */

  function hairStatusLine() {
    const days = state.hair.routine.filter((entry) => entry.steps.some((step) => String(step).trim())).length;
    const products = state.hair.products.length;
    const checkins = state.hair.checkins.length;
    return `Routine ${days} of 7 days · ${products} product${products === 1 ? '' : 's'} saved · ${checkins} check-in${checkins === 1 ? '' : 's'} saved.`;
  }

  function habitStatusLine() {
    const days = Object.keys(state.habits.days).length;
    const weeks = Object.keys(state.habits.reflections).length;
    const dayWord = days === 1 ? 'day' : 'days';
    return `Checklist saved for ${days} ${dayWord} · ${weeks} weekly reflection${weeks === 1 ? '' : 's'} saved.`;
  }

  function dietPlannedMeals() {
    return DIET_DAYS.reduce((count, day) => count + DIET_MEALS
      .filter((meal) => String((state.diet.board[day.key] || {})[meal.key] || '').trim()).length, 0);
  }

  function dietTodayEntry() {
    const iso = todayISO();
    const matches = state.diet.hydration.filter((entry) => entry.date === iso);
    return matches.length ? matches[matches.length - 1] : null;
  }

  function dietShoppingLeft() {
    return state.diet.shopping.filter((item) => !item.done).length;
  }

  function dietStatusLine() {
    const planned = dietPlannedMeals();
    const today = dietTodayEntry();
    const glasses = today ? today.glasses : 0;
    const energy = today ? `${today.energy} of 5` : 'not logged';
    const left = dietShoppingLeft();
    const glassWord = glasses === 1 ? 'glass' : 'glasses';
    const itemWord = left === 1 ? 'item' : 'items';
    return `Meals planned ${planned} of 28 · ${glasses} ${glassWord} of water today · Energy ${energy} · ${left} shopping ${itemWord} left.`;
  }

  function trainingStatusLine() {
    const dayName = weekdayShort(todayISO());
    const today = state.training.schedule.find((entry) => entry.day === dayName);
    const planned = state.training.schedule
      .filter((entry) => !entry.rest && (String(entry.focus).trim() || String(entry.exercises).trim())).length;
    const sessions = state.training.sessions.length;
    let todayText = 'Today is not in the schedule';
    if (today) {
      if (today.rest) todayText = 'Rest day today';
      else if (String(today.focus).trim()) todayText = `Today: ${esc(today.focus.trim())}`;
      else todayText = 'Today: no focus set yet';
    }
    return `${todayText} · ${planned} training day${planned === 1 ? '' : 's'} planned · ${sessions} session${sessions === 1 ? '' : 's'} logged.`;
  }

  function renderToday() {
    const host = $('#today-content');
    if (!host) return;
    const s = state.setup;
    const dateISO = todayISO();
    const active = activeActions();
    const doneCount = active.filter((a) => isDoneToday(a.id)).length;
    const parts = [];

    parts.push(`<div class="stack-lg">
      <section class="card">
        <p class="meta">${esc(formatLong(dateISO))}</p>
        <h2 style="margin-top:8px">Keep it small today.</h2>
        <p class="lede">A demo profile built from sample data. Nothing here is real health, purchase or account data.</p>
      </section>`);

    if (!s.completed) {
      parts.push(`<section class="card">
        <p class="meta">Setup unfinished</p>
        <h2 style="margin-top:8px">Four short questions first.</h2>
        <p class="lede">Setup saves after every step. Face Check needs an age band; under 18 or unknown keeps it off.</p>
        <button class="btn btn-primary btn-block" data-action="open-setup" data-focus-key="today-setup" style="margin-top:16px">Continue setup</button>
      </section>`);
    } else {
      const chips = [
        FOCUS_TIME[s.ageBand] || 'age unknown',
        s.noCost ? 'No-cost only' : (s.budget !== '' ? `NZD ${esc(s.budget)}/month` : 'Budget not set'),
        s.city ? esc(s.city) : 'City not set',
        `${esc(s.minutes)} min · ${esc(BEST_TIMES[s.bestTime] || 'Evening')}`,
      ];
      parts.push(`<section class="card">
        <div class="section-head"><h2>Your demo setup</h2><span class="pill${state.sampleProfile ? ' pill-warn' : ''}">${state.sampleProfile ? 'Sample profile' : 'Saved'}</span></div>
        <div class="badge-list badge-grid">${chips.map((c) => `<span class="badge">${c}</span>`).join('')}</div>
        <p class="field-help">Timezone: ${esc(s.timezone)} · Change it in Settings.</p>
      </section>`);

      parts.push(`<section class="card" id="today-charisma-card">
        <p class="meta">NTMaxing &amp; Charisma</p>
        <h2>Conversation practice</h2>
        <p class="lede">${charismaStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-charisma" data-focus-key="today-charisma" style="margin-top:16px">Open charisma toolkit</button>
      </section>`);

      parts.push(`<section class="card" id="today-debloating-card">
        <p class="meta">Debloating</p>
        <h2>Wellbeing journal</h2>
        <p class="lede">${debloatStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-debloating" data-focus-key="today-debloating" style="margin-top:16px">Open wellbeing journal</button>
      </section>`);

      parts.push(`<section class="card" id="today-evidence-card">
        <p class="meta">Class 14 · Debunking Thumbpulling and palate expanders</p>
        <h2>Debunking Thumbpulling and palate expanders toolkit</h2>
        <p class="lede">${evidenceStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-evidence" data-focus-key="today-evidence" style="margin-top:16px">Open toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Diet tracker</h2>
        <p class="lede">${dietStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-diet" data-focus-key="today-diet" style="margin-top:16px">Open diet toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Hair tracker</h2>
        <p class="lede">${hairStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-hair" data-focus-key="today-hair" style="margin-top:16px">Open hair toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Training tracker</h2>
        <p class="lede">${trainingStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-training" data-focus-key="today-training" style="margin-top:16px">Open training toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Skincare tracker</h2>
        <p class="lede">${skincareStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-skincare" data-focus-key="today-skincare" style="margin-top:16px">Open skincare toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Hygiene tracker</h2>
        <p class="lede">${hygieneStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-hygiene" data-focus-key="today-hygiene" style="margin-top:16px">Open hygiene toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Fashion tracker</h2>
        <p class="lede">${fashionStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-fashion" data-focus-key="today-fashion" style="margin-top:16px">Open fashion toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <h2>Puberty notebook</h2>
        <p class="lede">${pubertyStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-puberty" data-focus-key="today-puberty" style="margin-top:16px">Open puberty notebook</button>
      </section>`);

      parts.push(`<section class="card">
        <p class="meta">Pharmacology toolkit</p>
        <h2>Pharmacology reference organizer</h2>
        <p class="lede">${pharmacologyStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-pharmacology" data-focus-key="today-pharmacology" style="margin-top:16px">Open pharmacology organizer</button>
      </section>`);

      parts.push(`<section class="card">
        <p class="meta">Endocrinology toolkit</p>
        <h2>Endocrinology study toolkit</h2>
        <p class="lede">${endocrinologyStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-endocrinology" data-focus-key="today-endocrinology" style="margin-top:16px">Open endocrinology toolkit</button>
      </section>`);

      parts.push(`<section class="card">
        <p class="meta">Anti-Aging toolkit</p>
        <h2>Anti-Aging habits</h2>
        <p class="lede">${habitStatusLine()}</p>
        <button class="btn btn-primary btn-block" data-action="open-habits" data-focus-key="today-habits" style="margin-top:16px">Open anti-aging toolkit</button>
      </section>`);

      if (isUnder18()) {
        parts.push(`<section class="card">
          <p class="meta">Under-18 mode</p>
          <h2 style="margin-top:8px">Face Check stays off.</h2>
          <p class="lede">Cosmetic and diet advice is restricted. Plans in this demo use sleep, posture, fitness, confidence and grooming basics.</p>
        </section>`);
      }

      if (state.plan.status === 'draft') {
        parts.push(`<section class="card">
          <div class="section-head"><h2>Draft plan ready</h2><span class="pill pill-warn">Not confirmed</span></div>
          <p class="lede">Review and confirm it before it appears on Today.</p>
          <button class="btn btn-primary btn-block" data-action="go-plan" data-focus-key="today-review" style="margin-top:16px">Review draft plan</button>
        </section>`);
      }

      if (state.plan.status === 'confirmed' && active.length) {
        parts.push(`<section>
          <div class="section-head"><h2>This week’s actions</h2><span class="meta">${doneCount} of ${active.length} done today</span></div>
          <div class="stack">${active.map((a) => todayActionCard(a, dateISO)).join('')}</div>
        </section>`);
        const streak = currentStreak();
        parts.push(`<section class="card">
          <div class="section-head"><h2>Consistency</h2><span class="pill${streak > 0 ? ' pill-ok' : ''}">${streak > 0 ? `${streak}-day streak` : 'No streak yet'}</span></div>
          <p class="lede">${streak > 0
            ? 'Streaks come only from dates you actually saved. Missed days are recoverable — nothing is deducted.'
            : 'No saved completions yet. One tap on any action starts the record, and only real saved dates count.'}</p>
        </section>`);
      } else if (state.plan.status === 'confirmed' && !active.length) {
        parts.push(`<section class="card">
          <h2>No active actions</h2>
          <p class="lede">Every action is paused or archived. Restore one in Plan, or build a new plan.</p>
          <button class="btn btn-primary btn-block" data-action="go-plan" style="margin-top:16px">Open plan</button>
        </section>`);
      } else if (state.plan.status === 'none') {
        parts.push(`<section class="empty">
          <h2>No plan yet</h2>
          <p>Start with the synthetic Face Check, or turn your setup priorities into a draft.</p>
          <div class="btn-row">
            <button class="btn btn-primary" data-action="go-face" data-focus-key="today-face">Open Face Check</button>
            <button class="btn btn-secondary" data-action="go-plan" data-focus-key="today-plan">Build a plan</button>
          </div>
        </section>`);
      }
    }

    parts.push(`<p class="fineprint">${DEMO_NOTE} No real personal data is requested.</p></div>`);
    host.innerHTML = parts.join('');
  }

  function todayActionCard(action, dateISO) {
    const done = isDoneToday(action.id);
    const todayName = weekdayShort(dateISO);
    const isToday = action.day === todayName;
    return `<article class="card plan-card${done ? ' card-ok' : ''}">
      <div class="plan-card-head">
        <div>
          <p class="meta">${esc(action.day)} · ${esc(BEST_TIMES[state.setup.bestTime] || 'Evening')}</p>
          <h3 style="margin-top:4px">${esc(action.title)}</h3>
        </div>
        <span class="pill${done ? ' pill-ok' : ''}">${done ? 'Done' : (isToday ? 'Today' : 'This week')}</span>
      </div>
      <p class="plan-why">${esc(action.why)}</p>
      <button class="btn btn-secondary btn-block btn-sm" data-action="toggle-done" data-id="${esc(action.id)}" data-focus-key="done-${esc(action.id)}" aria-pressed="${done}">
        ${done ? 'Done today — tap to undo' : 'Mark done today'}
      </button>
    </article>`;
  }

  /* ---------- Face Check ---------- */

  function samplePhotoSVG() {
    return `<svg viewBox="0 0 160 160" role="img" aria-label="Synthetic line illustration of a neutral face, not a real person">
      <rect x="4" y="4" width="152" height="152" rx="18" fill="#1f2124" stroke="#30343a"></rect>
      <ellipse cx="80" cy="82" rx="40" ry="48" fill="none" stroke="#c9ccd1" stroke-width="2"></ellipse>
      <path d="M52 68c5-14 15-22 28-22s23 8 28 22" fill="none" stroke="#9aa0a8" stroke-width="2" stroke-linecap="round"></path>
      <circle cx="66" cy="78" r="2.2" fill="#e8eaee"></circle>
      <circle cx="94" cy="78" r="2.2" fill="#e8eaee"></circle>
      <path d="M80 80v14M76 98h8" fill="none" stroke="#9aa0a8" stroke-width="2" stroke-linecap="round"></path>
      <path d="M68 109c7 4 17 4 24 0" fill="none" stroke="#c9ccd1" stroke-width="2" stroke-linecap="round"></path>
      <path d="M30 34h16M30 34v16M130 34h-16M130 34v16M30 126h16M30 126v-16M130 126h-16M130 126v-16" fill="none" stroke="#9aa0a8" stroke-width="2" stroke-linecap="round"></path>
    </svg>`;
  }

  function renderFace() {
    const host = $('#face-content');
    if (!host) return;
    const s = state.setup;
    const parts = [];

    if (!s.completed) {
      parts.push(`<section class="empty">
        <h2>Finish setup first</h2>
        <p>Face Check needs an age band. Unknown or under 18 keeps it off.</p>
        <button class="btn btn-primary" data-action="open-setup" data-focus-key="face-setup">Continue setup</button>
      </section>`);
      host.innerHTML = parts.join('');
      return;
    }

    if (s.ageBand !== '18+') {
      const under = isUnder18();
      parts.push(`<section class="card">
        <p class="meta">${under ? 'Under-18 mode' : 'Age not confirmed'}</p>
        <h2 style="margin-top:8px">Face Check is off.</h2>
        <p class="lede">${under
          ? 'Under-18 profiles cannot use Face Check. Cosmetic and diet advice is restricted; the demo plan offers sleep, posture, fitness, confidence and grooming basics instead.'
          : 'Face Check stays off while your age band is unknown. Change it in setup if you are 18 or older.'}</p>
        <button class="btn btn-secondary btn-block" data-action="open-setup" data-focus-key="face-age-setup" style="margin-top:16px">Review age band</button>
      </section>`);
      host.innerHTML = parts.join('');
      return;
    }

    parts.push(`<p class="lede" style="margin-top:0">Plain, fixable appearance only. No attractiveness score, rank or diagnosis. Each analysis asks for consent first.</p>`);

    if (faceFailure) {
      parts.push(`<section class="card" role="alert">
        <span class="pill pill-danger">Simulated failure</span>
        <h2 style="margin-top:12px">The demo analysis didn’t run.</h2>
        <p class="lede">Nothing was saved and no photo was used. Try again, or go back to review consent. The rest of the demo keeps working.</p>
        <div class="btn-row" style="margin-top:16px">
          <button class="btn btn-primary" data-action="face-retry" data-focus-key="face-retry">Retry analysis</button>
          <button class="btn btn-secondary" data-action="face-reset" data-focus-key="face-reset">Back to consent</button>
        </div>
        <p class="fineprint">Demo control: this simulates a model timeout or exhausted credits. No live model is connected.</p>
      </section>`);
      host.innerHTML = parts.join('');
      return;
    }

    if (state.face.results && state.face.samplePhoto) {
      parts.push(`<section class="sample-photo">
        ${samplePhotoSVG()}
        <p class="sample-caption">Synthetic sample — not a real person.</p>
      </section>`);
      parts.push(`<section class="card">
        <div class="section-head"><h2>Sample analysis</h2><span class="pill pill-warn">No model connected</span></div>
        <p class="lede">Fixed sample output. In the live product this would come from the connected model after consent; wording is hedged for lighting and angle.</p>
        <div class="stack" style="margin-top:16px">${state.face.results.map(focusCard).join('')}</div>
      </section>`);

      if (state.plan.status === 'confirmed') {
        parts.push(`<section class="card">
          <p class="lede" style="margin-top:0">A plan is already active. Edit it on Plan, or archive actions to free a slot.</p>
          <button class="btn btn-secondary btn-block" data-action="go-plan" style="margin-top:16px">Open active plan</button>
        </section>`);
      } else if (state.plan.status === 'draft') {
        parts.push(`<button class="btn btn-primary btn-block" data-action="go-plan" data-focus-key="face-review">Review draft plan</button>`);
      } else {
        parts.push(`<button class="btn btn-primary btn-block" data-action="face-create-plan" data-focus-key="face-create">Create a 3-action draft plan</button>`);
      }

      parts.push(`<div class="btn-row">
        <button class="btn btn-secondary" data-action="face-rerun" data-focus-key="face-rerun">Run sample again</button>
        <button class="btn btn-danger" data-action="face-delete" data-focus-key="face-delete">Delete sample photo &amp; results</button>
      </div>`);
      parts.push(`<p class="fineprint">Delete removes the synthetic image and results from this browser. No photo ever leaves this page.</p>`);
      host.innerHTML = parts.join('');
      return;
    }

    if (state.face.skippedAt) {
      parts.push(`<section class="card">
        <h2>Photo skipped</h2>
        <p class="lede">Nothing was stored. You can keep using the plan, Today, Progress and Guide, or load the synthetic sample later.</p>
        <button class="btn btn-primary btn-block" data-action="face-reset" data-focus-key="face-consent-load" style="margin-top:16px">Load synthetic sample instead</button>
      </section>`);
      host.innerHTML = parts.join('');
      return;
    }

    // Consent screen — shown on each new analysis.
    parts.push(`<section class="card">
      <p class="meta">Consent</p>
      <h2 style="margin-top:8px">Before any analysis</h2>
      <p class="lede">In the live product, one face photo would go to the connected model service, which could access it. It would be deleted right after analysis unless you choose to keep it. Nothing is sent without your tap.</p>
      <div class="card-soft" style="margin-top:16px">
        <p><strong>This demo is different.</strong> There is no upload, no connected model and no network call. It will load a synthetic illustration and a fixed sample analysis.</p>
      </div>
      <label class="check-row" style="margin-top:16px">
        <input type="checkbox" id="face-consent-check">
        <span>I understand Face Check is general appearance guidance, not a diagnosis, and I consent to the demo loading a synthetic sample.</span>
      </label>
      <p class="field-error" id="face-consent-error" hidden>Please tick the consent box first. Nothing runs without it.</p>
      <label class="check-row">
        <input type="checkbox" id="simulate-failure">
        <span>Demo control: simulate a model failure first</span>
      </label>
      <button class="btn btn-primary btn-block" data-action="face-start" data-focus-key="face-start" style="margin-top:16px">Load synthetic sample &amp; analyse</button>
      <button class="btn btn-text" data-action="face-skip" data-focus-key="face-skip" style="margin-top:8px">Skip photo for now</button>
      <p class="fineprint">No real photo upload exists in this demo. Do not enter personal or health information.</p>
    </section>`);
    host.innerHTML = parts.join('');
  }

  function focusCard(f, index) {
    return `<article class="card card-soft focus-card">
      <p class="focus-rank">Focus ${index + 1} of ${state.face.results.length}</p>
      <h3>${esc(f.name)}</h3>
      <dl class="stack" style="gap:12px;margin:0">
        <div class="focus-block"><dt>What is visible</dt><dd>${esc(f.visible)}</dd></div>
        <div class="focus-block"><dt>Why it matters</dt><dd>${esc(f.why)}</dd></div>
        <div class="focus-block"><dt>One action</dt><dd>${esc(f.action)}</dd></div>
        <div class="focus-block"><dt>Ask a professional</dt><dd>${esc(f.proType)} — ${esc(f.pro)}</dd></div>
      </dl>
    </article>`;
  }

  function runAnalysis(simulatedFailure) {
    faceFailure = false;
    const consent = $('#face-consent-check');
    if (consent && !consent.checked) {
      const error = $('#face-consent-error');
      if (error) error.hidden = false;
      consent.focus();
      return;
    }
    const simulate = $('#simulate-failure');
    const shouldFail = simulatedFailure || !!(simulate && simulate.checked);
    const startBtn = $('[data-action="face-start"]');
    if (startBtn) { startBtn.disabled = true; startBtn.textContent = 'Analysing sample…'; }

    setTimeout(() => {
      if (shouldFail) {
        faceFailure = true;
        state.face.samplePhoto = false;
        state.face.results = null;
        state.face.skippedAt = null;
        save();
        renderFace();
        const main = $('#main');
        if (main) main.focus({ preventScroll: true });
        toast('Simulated model failure. Nothing was saved.');
        return;
      }
      state.face.results = SAMPLE_FOCUS.map((f) => ({ ...f }));
      state.face.samplePhoto = true;
      state.face.analysedAt = new Date().toISOString();
      state.face.skippedAt = null;
      save();
      renderFace();
      const main = $('#main');
      if (main) main.focus({ preventScroll: true });
      toast('Synthetic sample analysed. No model was called.');
    }, 600);
  }

  /* ---------- Plan ---------- */

  function buildDraftFromFace() {
    const top = (state.face.results || []).slice(0, 3);
    if (!top.length) return;
    state.plan = {
      status: 'draft',
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      actions: top.map((f, i) => ({
        id: uid('action'),
        title: f.actionShort || f.action,
        why: `${f.name}: ${f.why}`,
        day: ['Mon', 'Wed', 'Fri'][i] || 'Mon',
        status: 'draft',
      })),
    };
    save();
    showView('plan');
    toast('Draft plan created. Review it, then confirm.');
  }

  function buildDraftFromPriorities() {
    let picks = state.setup.priorities.slice(0, 3);
    if (isUnder18()) {
      const allowed = ['sleep', 'posture', 'fitness', 'confidence', 'grooming'];
      picks = picks.filter((p) => allowed.includes(p));
      if (!picks.length) picks = ['sleep', 'posture', 'fitness'];
    }
    if (!picks.length) picks = ['skin', 'grooming', 'posture'];
    state.plan = {
      status: 'draft',
      createdAt: new Date().toISOString(),
      confirmedAt: null,
      actions: picks.map((p, i) => ({
        id: uid('action'),
        title: PRIORITY_ACTIONS[p].title,
        why: PRIORITY_ACTIONS[p].why,
        day: ['Mon', 'Wed', 'Fri'][i] || 'Mon',
        status: 'draft',
      })),
    };
    save();
    showView('plan');
    toast('Draft plan built from your priorities. Review and confirm it.');
  }

  function renderPlan() {
    const host = $('#plan-content');
    if (!host) return;
    const plan = state.plan;
    const parts = [];

    parts.push(`<div class="stack-lg">
      <section>
        <h2 id="plan-heading" tabindex="-1">Your weekly plan</h2>
        <p class="lede">At most three small actions. Draft first; confirm to save. Missed days are recoverable.</p>
      </section>`);

    if (plan.status === 'none') {
      parts.push(`<section class="empty">
        <h2>No plan yet</h2>
        <p>Build a draft from your Face Check sample, or from the priorities you chose in setup.</p>
        <div class="btn-row" style="justify-content:center">
          <button class="btn btn-primary" data-action="plan-build" data-focus-key="plan-build">${state.setup.priorities.length ? 'Build from my priorities' : 'Open setup'}</button>
          <button class="btn btn-secondary" data-action="go-face">Open Face Check</button>
        </div>
      </section>`);
      parts.push(`<p class="fineprint">Live products are not connected in this demo. No prices or retailer links are invented.</p>`);
      parts.push(hairToolkitHTML());
      parts.push(dietToolkitHTML());
      parts.push(trainingToolkitHTML());
      parts.push(skincareToolkitHTML());
      parts.push(hygieneToolkitHTML());
      parts.push(fashionToolkitHTML());
      parts.push(pubertyToolkitHTML(), pharmacologyToolkitHTML(), endocrinologyToolkitHTML(), habitDashboardHTML(), charismaToolkitHTML(), debloatingToolkitHTML(), evidenceToolkitHTML());
      host.innerHTML = parts.join('') + '</div>';
      return;
    }

    if (plan.status === 'draft') {
      parts.push(`<section class="card card-warn">
        <div class="section-head"><h2>Draft — not saved yet</h2><span class="pill pill-warn">Draft</span></div>
        <p class="lede">Edit the details below, then confirm. Draft actions do not appear on Today.</p>
        <div class="btn-row" style="margin-top:16px">
          <button class="btn btn-primary" data-action="plan-confirm" data-focus-key="plan-confirm">Confirm plan</button>
          <button class="btn btn-text" data-action="plan-discard" data-focus-key="plan-discard">Discard draft</button>
        </div>
      </section>`);
    } else {
      parts.push(`<section class="card card-ok">
        <div class="section-head"><h2>Plan confirmed</h2><span class="pill pill-ok">Saved</span></div>
        <p class="lede">These actions appear on Today. Edit, pause or archive them whenever life changes.</p>
      </section>`);
    }

    if (isUnder18()) {
      parts.push(`<p class="card-soft">Under-18 mode: cosmetic and diet advice is restricted. This plan keeps to general habits.</p>`);
    }

    const visible = plan.actions.filter((a) => a.status !== 'archived');
    parts.push(`<section class="stack">${visible.map((a) => planActionCard(a)).join('')}</section>`);

    if (plan.status === 'draft') {
      parts.push(`<p class="fineprint">Confirming saves the plan in this browser. There is no account or server in the demo.</p>`);
    } else {
      parts.push(isUnder18() ? `<p class="fineprint">Product suggestions are off in under-18 mode. Ask a trusted adult or pharmacist about products.</p>` : `<div class="stack">
        <button class="btn btn-secondary btn-block" data-action="open-products" data-focus-key="plan-products">Products — demo not connected</button>
        <p class="fineprint">The live product would search real NZ retailers. This demo shows no prices or links.</p>
      </div>`);
    }

    const archived = plan.actions.filter((a) => a.status === 'archived');
    if (archived.length) {
      parts.push(`<details class="card">
        <summary>Archived actions (${archived.length})</summary>
        <div class="stack" style="margin-top:12px">${archived.map((a) => archivedCard(a)).join('')}</div>
      </details>`);
    }

    parts.push(hairToolkitHTML());
    parts.push(dietToolkitHTML());
    parts.push(trainingToolkitHTML());
    parts.push(skincareToolkitHTML());
    parts.push(hygieneToolkitHTML());
    parts.push(fashionToolkitHTML());
    parts.push(pubertyToolkitHTML(), pharmacologyToolkitHTML(), endocrinologyToolkitHTML(), habitDashboardHTML(), charismaToolkitHTML(), debloatingToolkitHTML(), evidenceToolkitHTML());
    host.innerHTML = parts.join('') + '</div>';
  }

  function planActionCard(a) {
    const done = isDoneToday(a.id);
    const isDraft = a.status === 'draft';
    const isPaused = a.status === 'paused';
    const pill = isDraft ? '<span class="pill pill-warn">Draft</span>'
      : isPaused ? '<span class="pill pill-warn">Paused</span>'
      : '<span class="pill pill-ok">Active</span>';
    return `<article class="card plan-card">
      <div class="plan-card-head">
        <div>
          <p class="meta">${esc(a.day)} · weekly action</p>
          <h3 style="margin-top:4px">${esc(a.title)}</h3>
        </div>
        ${pill}
      </div>
      <p class="plan-why">${esc(a.why)}</p>
      ${a.status === 'active' ? `<div class="chip-row">
        <button class="btn btn-secondary btn-sm" data-action="toggle-done" data-id="${esc(a.id)}" data-focus-key="done-${esc(a.id)}" aria-pressed="${done}">${done ? 'Done today' : 'Mark done today'}</button>
      </div>` : ''}
      <details>
        <summary>Edit action details</summary>
        <div class="action-edit" style="margin-top:12px">
          <label for="title-${esc(a.id)}">Action</label>
          <input id="title-${esc(a.id)}" type="text" maxlength="90" value="${esc(a.title)}" data-edit-id="${esc(a.id)}" data-edit-field="title">
          <label for="day-${esc(a.id)}">Day</label>
          <select id="day-${esc(a.id)}" data-edit-id="${esc(a.id)}" data-edit-field="day">
            ${DAYS.map((d) => `<option value="${d}"${a.day === d ? ' selected' : ''}>${d}</option>`).join('')}
          </select>
          <p class="field-help">Changes save when you leave the field. Blank titles fall back to the saved text.</p>
        </div>
      </details>
      ${isDraft ? '' : `<div class="btn-row">
        ${isPaused
          ? `<button class="btn btn-secondary btn-sm" data-action="plan-resume" data-id="${esc(a.id)}">Resume</button>`
          : `<button class="btn btn-secondary btn-sm" data-action="plan-pause" data-id="${esc(a.id)}">Pause</button>`}
        <button class="btn btn-text" data-action="plan-archive" data-id="${esc(a.id)}">Archive</button>
      </div>`}
    </article>`;
  }

  function archivedCard(a) {
    return `<div class="item">
      <div class="item-body"><p class="item-text">${esc(a.title)}</p><p class="item-date">${esc(a.day)} · archived</p></div>
      <button class="btn btn-secondary btn-sm" data-action="plan-restore" data-id="${esc(a.id)}">Restore</button>
    </div>`;
  }

  function confirmPlan() {
    if (!state.plan.actions.length) return;
    if (nonArchivedCount() > 3) {
      toast('A plan can hold at most three actions.');
      return;
    }
    state.plan.status = 'confirmed';
    state.plan.confirmedAt = new Date().toISOString();
    state.plan.actions.forEach((a) => { if (a.status === 'draft') a.status = 'active'; });
    save();
    renderCurrent();
    toast('Plan confirmed and saved in this browser.');
  }

  function discardPlan() {
    state.plan = { status: 'none', actions: [], createdAt: null, confirmedAt: null };
    save();
    renderCurrent();
    toast('Draft discarded. Nothing was saved.');
  }

  function toggleDone(id) {
    const action = state.plan.actions.find((a) => a.id === id);
    if (!action || action.status !== 'active') return;
    const date = todayISO();
    const arr = Array.isArray(state.completions[date]) ? state.completions[date].slice() : [];
    const idx = arr.indexOf(id);
    if (idx >= 0) {
      arr.splice(idx, 1);
      toast('Completion removed. The saved date no longer counts.');
    } else {
      arr.push(id);
      toast('Saved for today. Consistency uses saved dates only.');
    }
    if (arr.length) state.completions[date] = arr;
    else delete state.completions[date];
    save();
    renderCurrent();
  }

  /* ---------- Hair toolkit ---------- */

  function defaultHairRoutine() {
    return DAYS.map((day) => ({ day, steps: (DEFAULT_HAIR_STEPS[day] || []).slice() }));
  }

  function normalizeHairRoutine(raw) {
    const base = defaultHairRoutine();
    if (!Array.isArray(raw)) return base;
    return base.map((entry) => {
      const saved = raw.find((item) => item && item.day === entry.day);
      if (!saved || !Array.isArray(saved.steps)) return entry;
      return {
        day: entry.day,
        steps: saved.steps.slice(0, 8).map((step) => String(step == null ? '' : step).slice(0, 90)),
      };
    });
  }

  function hairTypeLabel(value) {
    const found = HAIR_PRODUCT_TYPES.find((t) => t.value === value);
    return found ? found.label : 'Other';
  }

  function hairSampleSVG() {
    return `<svg viewBox="0 0 96 96" role="img" aria-label="Sample hair photo placeholder, generated in this browser, not a real person">
      <rect x="3" y="3" width="90" height="90" rx="12" fill="#1f2124" stroke="#30343a"></rect>
      <path d="M48 20c15 0 24 11 24 26 0 6-2 11-5 14v-9c0-9-7-16-19-16s-19 7-19 16v9c-3-3-5-8-5-14 0-15 9-26 24-26Z" fill="none" stroke="#c9ccd1" stroke-width="2" stroke-linejoin="round"></path>
      <path d="M31 52c3 14 10 21 17 21s14-7 17-21" fill="none" stroke="#9aa0a8" stroke-width="2" stroke-linecap="round"></path>
      <path d="M13 13h10M13 13v10M83 13H73M83 13v10" fill="none" stroke="#9aa0a8" stroke-width="2" stroke-linecap="round"></path>
    </svg>`;
  }

  function hairDayCard(entry) {
    const steps = entry.steps.map((step, index) => `<div class="hair-step-row">
      <input type="text" maxlength="90" value="${esc(step)}" data-hair-day="${esc(entry.day)}" data-hair-step="${index}" aria-label="${esc(entry.day)} step ${index + 1}">
      <button class="btn btn-text btn-sm" type="button" data-action="hair-step-remove" data-day="${esc(entry.day)}" data-step="${index}" data-focus-key="hair-remove-${esc(entry.day)}-${index}" aria-label="Remove ${esc(entry.day)} step ${index + 1}">Remove</button>
    </div>`).join('');
    return `<article class="card-soft hair-day">
      <div class="section-head"><h3>${esc(entry.day)}</h3><span class="pill">${entry.steps.length} step${entry.steps.length === 1 ? '' : 's'}</span></div>
      ${entry.steps.length ? `<div class="stack" style="gap:8px">${steps}</div>` : '<p class="field-help">No steps for this day yet.</p>'}
      <button class="btn btn-secondary btn-sm" type="button" data-action="hair-step-add" data-day="${esc(entry.day)}" data-focus-key="hair-add-${esc(entry.day)}">Add a step to ${esc(entry.day)}</button>
    </article>`;
  }

  function hairProductItem(product) {
    const ref = HAIRCUT_REFS.find((r) => r.value === (product.haircut || ''));
    return `<div class="item">
      <div class="item-body">
        <p class="item-date">${esc(hairTypeLabel(product.type))}</p>
        <p class="item-text"><strong>${esc(product.name)}</strong></p>
        ${product.note ? `<p class="item-text">${esc(product.note)}</p>` : ''}
        <p class="item-date">Haircut reference: ${esc(ref ? ref.label : 'No haircut reference')}</p>
      </div>
      <button class="btn btn-text" type="button" data-action="hair-product-remove" data-id="${esc(product.id)}" data-focus-key="hair-product-${esc(product.id)}" aria-label="Remove ${esc(product.name)} from the product journal">Remove</button>
    </div>`;
  }

  function hairCheckinItem(checkin) {
    return `<div class="item">
      <div class="item-body">
        <p class="item-date">${esc(formatLong(checkin.date))}${checkin.samplePhoto ? ' <span class="pill pill-warn">SAMPLE photo</span>' : ''}</p>
        ${checkin.note ? `<p class="item-text">${esc(checkin.note)}</p>` : '<p class="item-text">No note added.</p>'}
        ${checkin.samplePhoto ? `<figure class="hair-photo">${hairSampleSVG()}<figcaption>Sample placeholder generated in this browser. Not a real photo.</figcaption></figure>` : ''}
      </div>
      <button class="btn btn-text" type="button" data-action="hair-checkin-remove" data-id="${esc(checkin.id)}" data-focus-key="hair-checkin-${esc(checkin.id)}" aria-label="Delete hair check-in from ${esc(formatLong(checkin.date))}">Delete</button>
    </div>`;
  }

  function hairToolkitHTML() {
    const routine = state.hair.routine;
    const products = state.hair.products;
    const checkins = state.hair.checkins.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    return `<section id="hair-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Hair toolkit</p>
        <h2 style="margin-top:8px">Your routine, products and check-ins</h2>
        <p class="lede">A local record you fill in yourself. It does not assess or score your hair; every entry is yours.</p>
        <p class="field-help">Saved in this browser with the rest of the demo. No account, no network call and no real photo.</p>
        ${isUnder18() ? '<p class="fineprint">Under-18 mode: this stays a record you fill in. No product or cosmetic recommendations are given here.</p>' : ''}
      </section>

      <section class="card">
        <div class="section-head"><h2>Weekly hair routine</h2><span class="pill">7 days</span></div>
        <p class="lede">Starting steps are editable examples. Changes save in this browser as you type.</p>
        <div class="stack" style="margin-top:16px">${routine.map((entry) => hairDayCard(entry)).join('')}</div>
      </section>

      <section class="card">
        <div class="section-head"><h2>Product journal</h2><span class="pill">${products.length} saved</span></div>
        <p class="lede">Your own notes on what you use and how. Nothing is searched, priced or linked in this demo.</p>
        <form data-form="hair-product" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Product name</span>
            <input id="hair-product-name" name="name" type="text" maxlength="60" placeholder="e.g. Daily shampoo" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Type</span>
            <select id="hair-product-type" name="type">
              ${HAIR_PRODUCT_TYPES.map((t) => `<option value="${esc(t.value)}">${esc(t.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Usage note</span>
            <textarea id="hair-product-note" name="note" maxlength="200" placeholder="e.g. Two pumps, wash and rinse"></textarea>
          </label>
          <label class="field">
            <span class="field-label">Haircut reference (optional)</span>
            <select id="hair-product-haircut" name="haircut">
              ${HAIRCUT_REFS.map((r) => `<option value="${esc(r.value)}">${esc(r.label)}</option>`).join('')}
            </select>
          </label>
          <p class="field-error" id="hair-product-error" hidden>Add a product name before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="hair-product-add" style="margin-top:16px">Add to product journal</button>
        </form>
        ${products.length ? `<div class="item-list">${products.map((p) => hairProductItem(p)).join('')}</div>` : '<p class="lede">No products saved yet. Add one above; nothing is invented for you.</p>'}
      </section>

      <section class="card">
        <div class="section-head"><h2>Hair check-ins</h2><span class="pill">${checkins.length} saved</span></div>
        <p class="lede">A dated note on how the week went. The note and the sample photo placeholder are both optional.</p>
        <form data-form="hair-checkin" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Date</span>
            <input id="hair-checkin-date" name="date" type="date" max="${esc(todayISO())}" value="${esc(todayISO())}">
          </label>
          <label class="field">
            <span class="field-label">Note (optional)</span>
            <textarea id="hair-checkin-note" name="note" maxlength="300" placeholder="e.g. Routine felt manageable this week"></textarea>
          </label>
          <label class="check-row">
            <input type="checkbox" id="hair-checkin-photo">
            <span>Attach a SAMPLE photo placeholder (generated in this browser, not a real photo)</span>
          </label>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="hair-checkin-add" style="margin-top:16px">Save hair check-in</button>
        </form>
        ${checkins.length ? `<div class="item-list">${checkins.map((c) => hairCheckinItem(c)).join('')}</div>` : '<p class="lede">No check-ins yet. One appears here only after you save it.</p>'}
      </section>
    </section>`;
  }

  function addHairStep(day) {
    const entry = state.hair.routine.find((d) => d.day === day);
    if (!entry) return;
    if (entry.steps.length >= 8) {
      toast('A day can hold at most eight steps.');
      return;
    }
    entry.steps.push('');
    save();
    renderCurrent();
    const input = document.querySelector(`[data-hair-day="${day}"][data-hair-step="${entry.steps.length - 1}"]`);
    if (input) input.focus({ preventScroll: true });
  }

  function removeHairStep(day, index) {
    const entry = state.hair.routine.find((d) => d.day === day);
    if (!entry || !Number.isInteger(index) || index < 0 || index >= entry.steps.length) return;
    entry.steps.splice(index, 1);
    save();
    renderCurrent();
    toast('Routine step removed.');
  }

  function removeHairProduct(id) {
    state.hair.products = state.hair.products.filter((p) => p.id !== id);
    save();
    renderCurrent();
    toast('Product removed from the journal.');
  }

  function removeHairCheckin(id) {
    state.hair.checkins = state.hair.checkins.filter((c) => c.id !== id);
    save();
    renderCurrent();
    toast('Hair check-in deleted.');
  }

  function saveHairProduct() {
    const nameEl = $('#hair-product-name');
    const typeEl = $('#hair-product-type');
    const noteEl = $('#hair-product-note');
    const refEl = $('#hair-product-haircut');
    const error = $('#hair-product-error');
    const name = nameEl ? nameEl.value.trim().slice(0, 60) : '';
    if (!name) {
      if (error) error.hidden = false;
      if (nameEl) nameEl.focus();
      return;
    }
    state.hair.products.push({
      id: uid('hair-product'),
      name,
      type: typeEl ? typeEl.value : 'other',
      note: noteEl ? noteEl.value.trim().slice(0, 200) : '',
      haircut: refEl ? refEl.value : '',
      addedAt: new Date().toISOString(),
    });
    save();
    renderCurrent();
    toast('Product saved in this browser.');
  }

  function saveHairCheckin() {
    const dateEl = $('#hair-checkin-date');
    const noteEl = $('#hair-checkin-note');
    const photoEl = $('#hair-checkin-photo');
    const iso = dateEl && /^\d{4}-\d{2}-\d{2}$/.test(dateEl.value) ? dateEl.value : todayISO();
    state.hair.checkins.push({
      id: uid('hair-checkin'),
      date: iso,
      note: noteEl ? noteEl.value.trim().slice(0, 300) : '',
      samplePhoto: !!(photoEl && photoEl.checked),
    });
    save();
    renderCurrent();
    toast('Hair check-in saved in this browser.');
  }

  /* ---------- Diet toolkit ---------- */

  function defaultDietBoard() {
    const board = {};
    DIET_DAYS.forEach((day) => {
      board[day.key] = {};
      DIET_MEALS.forEach((meal) => { board[day.key][meal.key] = ''; });
    });
    return board;
  }

  function normalizeDietBoard(raw) {
    const base = defaultDietBoard();
    if (!raw || typeof raw !== 'object') return base;
    DIET_DAYS.forEach((day) => {
      const saved = raw[day.key];
      if (!saved || typeof saved !== 'object') return;
      DIET_MEALS.forEach((meal) => {
        const value = saved[meal.key];
        base[day.key][meal.key] = typeof value === 'string' ? value.slice(0, 80) : '';
      });
    });
    return base;
  }

  function clampGlasses(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.min(12, Math.max(0, Math.round(n)));
  }

  function clampEnergy(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return 3;
    return Math.min(5, Math.max(1, Math.round(n)));
  }

  function normalizeDietHydration(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `diet-hydration-${index}`),
        date: typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : '',
        glasses: clampGlasses(entry.glasses),
        energy: clampEnergy(entry.energy),
        note: String(entry.note == null ? '' : entry.note).slice(0, 200),
      }))
      .filter((entry) => entry.date);
  }

  function normalizeDietShopping(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => item && typeof item === 'object')
      .map((item, index) => ({
        id: String(item.id || `diet-shopping-${index}`),
        text: String(item.text == null ? '' : item.text).slice(0, 80).trim(),
        done: item.done === true,
      }))
      .filter((item) => item.text);
  }

  function dietDayBoardCard(day) {
    const entry = state.diet.board[day.key];
    const filled = DIET_MEALS.filter((meal) => String(entry[meal.key]).trim()).length;
    return `<form class="card-soft diet-day" data-form="diet-day" data-day="${esc(day.key)}" novalidate>
      <div class="section-head"><h3>${esc(day.label)}</h3><span class="pill">${filled} of 4 planned</span></div>
      <div class="diet-meal-fields">
        ${DIET_MEALS.map((meal) => `<label class="field">
          <span class="field-label">${esc(meal.label)}</span>
          <input id="diet-${esc(day.key)}-${esc(meal.key)}" name="${esc(meal.key)}" type="text" maxlength="80" value="${esc(entry[meal.key])}" placeholder="${esc(meal.placeholder)}" autocomplete="off">
        </label>`).join('')}
      </div>
      <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="diet-save-${esc(day.key)}">Save ${esc(day.label)}</button>
    </form>`;
  }

  function dietHydrationItem(entry) {
    return `<div class="item">
      <div class="item-body">
        <p class="item-date">${esc(formatLong(entry.date))} · ${entry.glasses} glass${entry.glasses === 1 ? '' : 'es'} · energy ${entry.energy} of 5</p>
        ${entry.note ? `<p class="item-text">${esc(entry.note)}</p>` : '<p class="item-text">No note added.</p>'}
      </div>
      <button class="btn btn-text" type="button" data-action="diet-hydration-remove" data-id="${esc(entry.id)}" data-focus-key="diet-hydration-${esc(entry.id)}" aria-label="Delete hydration entry from ${esc(formatLong(entry.date))}">Delete</button>
    </div>`;
  }

  function dietShoppingItem(item) {
    return `<div class="item">
      <label class="check-row" style="margin-top:0">
        <input type="checkbox" data-action="diet-shopping-toggle" data-id="${esc(item.id)}"${item.done ? ' checked' : ''}>
        <span class="${item.done ? 'diet-done' : ''}">${esc(item.text)}</span>
      </label>
      <button class="btn btn-text" type="button" data-action="diet-shopping-remove" data-id="${esc(item.id)}" aria-label="Delete ${esc(item.text)} from the shopping list">Delete</button>
    </div>`;
  }

  function dietToolkitHTML() {
    const hydration = state.diet.hydration.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const shopping = state.diet.shopping;
    const planned = dietPlannedMeals();
    const left = dietShoppingLeft();
    const total = shopping.length;
    return `<section id="diet-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Saved in this browser</p>
        <h2 style="margin-top:8px">Diet toolkit</h2>
        <p class="lede">A board, journal and list you fill in yourself. Nothing is assessed, scored or suggested; every entry is yours.</p>
        <p class="field-help">Saved in this browser with the rest of the demo. No account, no network call and no external data.</p>
      </section>

      <section class="card">
        <div class="section-head"><h2>Meal plan</h2><span class="pill">${planned} of 28 planned</span></div>
        <p class="lede">Plan any day in any order. Each day saves on its own, so changing one day leaves the others alone.</p>
        <div class="stack" style="margin-top:16px">${DIET_DAYS.map((day) => dietDayBoardCard(day)).join('')}</div>
      </section>

      <section class="card">
        <div class="section-head"><h2>Hydration and energy</h2><span class="pill">${hydration.length} saved</span></div>
        <p class="lede">A dated note of how much water you drank and how your energy felt. One is low and five is high; both are your own labels, not a score.</p>
        <form data-form="diet-hydration" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Date</span>
            <input id="diet-hydration-date" name="date" type="date" max="${esc(todayISO())}" value="${esc(todayISO())}">
          </label>
          <label class="field">
            <span class="field-label">Glasses of water (0 to 12)</span>
            <input id="diet-hydration-glasses" name="glasses" type="number" min="0" max="12" step="1" inputmode="numeric" placeholder="0 to 12">
          </label>
          <label class="field">
            <span class="field-label">Energy (1 low to 5 high)</span>
            <select id="diet-hydration-energy" name="energy">
              <option value="1">1 — Low</option>
              <option value="2">2</option>
              <option value="3" selected>3 — Steady</option>
              <option value="4">4</option>
              <option value="5">5 — High</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">Note (optional)</span>
            <textarea id="diet-hydration-note" name="note" maxlength="200" placeholder="e.g. Felt steady after a walk"></textarea>
          </label>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="diet-hydration-save" style="margin-top:16px">Save hydration entry</button>
        </form>
        ${hydration.length ? `<div class="item-list">${hydration.map((entry) => dietHydrationItem(entry)).join('')}</div>` : '<p class="lede">No entries yet. One appears here only after you save it.</p>'}
      </section>

      <section class="card">
        <div class="section-head"><h2>Shopping list</h2><span class="pill">${left} of ${total} left</span></div>
        <p class="lede">Add what you want to pick up. Tick items off as you go; the count shows how many are left.</p>
        <form data-form="diet-shopping" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Item</span>
            <input id="diet-shopping-text" name="text" type="text" maxlength="80" placeholder="e.g. Oats" autocomplete="off">
          </label>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="diet-shopping-add" style="margin-top:16px">Add to shopping list</button>
        </form>
        ${shopping.length ? `<div class="item-list">${shopping.map((item) => dietShoppingItem(item)).join('')}</div>` : '<p class="lede">Nothing on the list yet. Add an item above; nothing is invented for you.</p>'}
      </section>
    </section>`;
  }

  function saveDietDay(form) {
    const key = form.dataset.day;
    const entry = state.diet.board[key];
    const day = DIET_DAYS.find((d) => d.key === key);
    if (!entry) return;
    DIET_MEALS.forEach((meal) => {
      const input = form.querySelector(`[name="${meal.key}"]`);
      entry[meal.key] = input ? input.value.trim().slice(0, 80) : '';
    });
    save();
    renderCurrent();
    toast(`${day ? day.label : 'Day'} meal plan saved in this browser.`);
  }

  function saveDietHydration() {
    const dateEl = $('#diet-hydration-date');
    const glassesEl = $('#diet-hydration-glasses');
    const energyEl = $('#diet-hydration-energy');
    const noteEl = $('#diet-hydration-note');
    const iso = dateEl && /^\d{4}-\d{2}-\d{2}$/.test(dateEl.value) ? dateEl.value : todayISO();
    state.diet.hydration.push({
      id: uid('diet-hydration'),
      date: iso,
      glasses: clampGlasses(glassesEl ? glassesEl.value : 0),
      energy: clampEnergy(energyEl ? energyEl.value : 3),
      note: noteEl ? noteEl.value.trim().slice(0, 200) : '',
    });
    save();
    renderCurrent();
    toast('Hydration entry saved in this browser.');
  }

  function removeDietHydration(id) {
    state.diet.hydration = state.diet.hydration.filter((entry) => entry.id !== id);
    save();
    renderCurrent();
    toast('Hydration entry deleted.');
  }

  function addDietShopping() {
    const input = $('#diet-shopping-text');
    const text = input ? input.value.trim().slice(0, 80) : '';
    if (!text) {
      if (input) input.focus();
      toast('Add an item name before saving.');
      return;
    }
    state.diet.shopping.push({ id: uid('diet-shopping'), text, done: false });
    save();
    renderCurrent();
    toast('Shopping item added.');
  }

  function toggleDietShopping(id) {
    const item = state.diet.shopping.find((entry) => entry.id === id);
    if (!item) return;
    item.done = !item.done;
    save();
    renderCurrent();
    toast(item.done ? 'Item ticked off.' : 'Item unticked.');
  }

  function removeDietShopping(id) {
    state.diet.shopping = state.diet.shopping.filter((entry) => entry.id !== id);
    save();
    renderCurrent();
    toast('Shopping item deleted.');
  }

  /* ---------- Training toolkit ---------- */

  function clampTrainingText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultTrainingSchedule() {
    return DAYS.map((day) => ({ day, focus: '', exercises: '', note: '', rest: false }));
  }

  function normalizeTrainingSchedule(raw) {
    const base = defaultTrainingSchedule();
    if (!Array.isArray(raw)) return base;
    return base.map((entry) => {
      const saved = raw.find((item) => item && item.day === entry.day);
      if (!saved) return entry;
      return {
        day: entry.day,
        focus: clampTrainingText(saved.focus, TRAINING_FOCUS_MAX),
        exercises: clampTrainingText(saved.exercises, TRAINING_EXERCISES_MAX),
        note: clampTrainingText(saved.note, TRAINING_NOTE_MAX),
        rest: saved.rest === true,
      };
    });
  }

  function normalizeTrainingSessions(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `training-session-${index}`),
        date: typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : '',
        day: clampTrainingText(entry.day, 3),
        exercises: clampTrainingText(entry.exercises, TRAINING_SESSION_EXERCISES_MAX),
        note: clampTrainingText(entry.note, TRAINING_NOTE_MAX),
        loggedAt: typeof entry.loggedAt === 'string' ? entry.loggedAt : '',
      }))
      .filter((entry) => entry.date && entry.exercises);
  }

  function trainingDayCard(entry) {
    const key = entry.day.toLowerCase();
    const focus = String(entry.focus || '');
    const exercises = String(entry.exercises || '');
    const note = String(entry.note || '');
    const filled = !entry.rest && (focus.trim() || exercises.trim());
    const pill = entry.rest
      ? '<span class="pill pill-warn">Rest day</span>'
      : `<span class="pill${filled ? ' pill-ok' : ''}">${filled ? 'Planned' : 'Not set'}</span>`;
    return `<form id="training-day-${esc(key)}" class="card-soft training-day${entry.rest ? ' training-day-rest' : ''}" data-form="training-day" data-day="${esc(key)}" novalidate>
      <div class="section-head"><h3>${esc(entry.day)}</h3>${pill}</div>
      <label class="field">
        <span class="field-label">Split or focus</span>
        <input id="training-${esc(key)}-focus" name="focus" type="text" maxlength="${TRAINING_FOCUS_MAX}" value="${esc(focus)}" placeholder="e.g. Push — chest, shoulders, triceps" autocomplete="off">
      </label>
      <label class="field">
        <span class="field-label">Exercises</span>
        <textarea id="training-${esc(key)}-exercises" name="exercises" maxlength="${TRAINING_EXERCISES_MAX}" placeholder="e.g. Bench press 3×8, overhead press 3×10">${esc(exercises)}</textarea>
      </label>
      <label class="field">
        <span class="field-label">Exercise notes</span>
        <textarea id="training-${esc(key)}-note" name="note" maxlength="${TRAINING_NOTE_MAX}" placeholder="e.g. Keep rest to 90 seconds">${esc(note)}</textarea>
      </label>
      <label class="check-row">
        <input type="checkbox" id="training-${esc(key)}-rest" name="rest" data-training-rest data-day="${esc(key)}"${entry.rest ? ' checked' : ''}>
        <span>Rest day</span>
      </label>
      <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="training-save-${esc(key)}">Save ${esc(entry.day)}</button>
    </form>`;
  }

  function trainingSessionItem(session) {
    return `<div class="item">
      <div class="item-body">
        <p class="item-date">${esc(formatLong(session.date))}</p>
        <p class="item-text">${esc(session.exercises)}</p>
        ${session.note ? `<p class="item-text">${esc(session.note)}</p>` : ''}
      </div>
      <button class="btn btn-text" type="button" data-action="training-session-remove" data-id="${esc(session.id)}" data-focus-key="training-session-${esc(session.id)}" aria-label="Delete training session from ${esc(formatLong(session.date))}">Delete</button>
    </div>`;
  }

  function trainingToolkitHTML() {
    const schedule = state.training.schedule;
    const sessions = state.training.sessions.slice()
      .sort((a, b) => (a.date === b.date ? String(b.loggedAt).localeCompare(String(a.loggedAt)) : (a.date < b.date ? 1 : -1)));
    const planned = schedule.filter((entry) => !entry.rest && (String(entry.focus).trim() || String(entry.exercises).trim())).length;
    const restDays = schedule.filter((entry) => entry.rest).length;
    return `<section id="training-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Training toolkit</p>
        <h2 style="margin-top:8px">Your week, notes and session log</h2>
        <p class="lede">Edit the split and exercises for each day, mark rest days, and log sessions after you train. Nothing is assessed or scored; every entry is yours.</p>
        <p class="field-help">Saved in this browser with the rest of the demo. No account, no network call and no coaching advice.</p>
      </section>

      <section class="card">
        <div class="section-head"><h2>Weekly training schedule</h2><span class="pill">${planned} planned · ${restDays} rest</span></div>
        <p class="lede">Set a split or focus and the exercises for each day. Tick rest day when you plan to recover; notes stay editable either way.</p>
        <div class="stack" style="margin-top:16px">${schedule.map((entry) => trainingDayCard(entry)).join('')}</div>
      </section>

      <section class="card">
        <div class="section-head"><h2>Session log</h2><span class="pill">${sessions.length} saved</span></div>
        <p class="lede">Log a session after you train. The day is taken from the date you pick, and saved entries stay until you delete them.</p>
        <form data-form="training-session" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Date</span>
            <input id="training-session-date" name="date" type="date" max="${esc(todayISO())}" value="${esc(todayISO())}">
          </label>
          <label class="field">
            <span class="field-label">Exercises</span>
            <textarea id="training-session-exercises" name="exercises" maxlength="${TRAINING_SESSION_EXERCISES_MAX}" placeholder="e.g. Squat 3×5, row 3×8, 20-minute walk"></textarea>
          </label>
          <label class="field">
            <span class="field-label">Notes (optional)</span>
            <textarea id="training-session-note" name="note" maxlength="${TRAINING_NOTE_MAX}" placeholder="e.g. Felt strong; add 2.5 kg next time"></textarea>
          </label>
          <p class="field-error" id="training-session-error" hidden>Add at least one exercise before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="training-session-add" style="margin-top:16px">Save session</button>
        </form>
        ${sessions.length ? `<div class="item-list">${sessions.map((session) => trainingSessionItem(session)).join('')}</div>` : '<p class="lede">No sessions logged yet. One appears here only after you save it.</p>'}
      </section>
    </section>`;
  }

  function saveTrainingDay(form, options = {}) {
    const key = form.dataset.day;
    const entry = state.training.schedule.find((day) => day.day.toLowerCase() === key);
    if (!entry) return;
    const focusEl = form.querySelector('[name="focus"]');
    const exercisesEl = form.querySelector('[name="exercises"]');
    const noteEl = form.querySelector('[name="note"]');
    const restEl = form.querySelector('[name="rest"]');
    entry.focus = clampTrainingText(focusEl ? focusEl.value.trim() : '', TRAINING_FOCUS_MAX);
    entry.exercises = clampTrainingText(exercisesEl ? exercisesEl.value.trim() : '', TRAINING_EXERCISES_MAX);
    entry.note = clampTrainingText(noteEl ? noteEl.value.trim() : '', TRAINING_NOTE_MAX);
    entry.rest = !!(restEl && restEl.checked);
    save();
    renderCurrent();
    toast(options.rest
      ? `${entry.day} marked as ${entry.rest ? 'a rest day' : 'a training day'}.`
      : `${entry.day} training day saved in this browser.`);
  }

  function saveTrainingSession() {
    const dateEl = $('#training-session-date');
    const exercisesEl = $('#training-session-exercises');
    const noteEl = $('#training-session-note');
    const error = $('#training-session-error');
    const iso = dateEl && /^\d{4}-\d{2}-\d{2}$/.test(dateEl.value) ? dateEl.value : todayISO();
    const exercises = exercisesEl ? exercisesEl.value.trim().slice(0, TRAINING_SESSION_EXERCISES_MAX) : '';
    if (!exercises) {
      if (error) error.hidden = false;
      if (exercisesEl) exercisesEl.focus();
      return;
    }
    state.training.sessions.push({
      id: uid('training-session'),
      date: iso,
      day: weekdayShort(iso),
      exercises,
      note: noteEl ? noteEl.value.trim().slice(0, TRAINING_NOTE_MAX) : '',
      loggedAt: new Date().toISOString(),
    });
    save();
    renderCurrent();
    toast('Training session saved in this browser.');
  }

  function removeTrainingSession(id) {
    state.training.sessions = state.training.sessions.filter((entry) => entry.id !== id);
    save();
    renderCurrent();
    toast('Training session deleted.');
  }

  /* ---------- Skincare toolkit ---------- */

  function clampSkincareText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultSkincareRoutine() {
    return SKINCARE_STEPS.map((step) => ({ id: step.id, slot: step.slot, text: step.text }));
  }

  function normalizeSkincareRoutine(raw) {
    const base = defaultSkincareRoutine();
    if (!Array.isArray(raw)) return base;
    return base.map((step) => {
      const saved = raw.find((item) => item && item.id === step.id);
      if (!saved) return step;
      return {
        id: step.id,
        slot: step.slot,
        text: clampSkincareText(saved.text, SKINCARE_STEP_TEXT_MAX).trim() || step.text,
      };
    });
  }

  function normalizeSkincareChecks(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const valid = new Set(SKINCARE_STEPS.map((step) => step.id));
    const out = {};
    Object.keys(raw).forEach((iso) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
      const day = raw[iso];
      if (!day || typeof day !== 'object' || Array.isArray(day)) return;
      const kept = {};
      valid.forEach((id) => { if (day[id] === true) kept[id] = true; });
      if (Object.keys(kept).length) out[iso] = kept;
    });
    return out;
  }

  function normalizeSkincareProducts(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `skincare-product-${index}`),
        name: clampSkincareText(entry.name, SKINCARE_PRODUCT_NAME_MAX).trim(),
        type: SKINCARE_PRODUCT_TYPES.some((t) => t.value === entry.type) ? entry.type : 'other',
        note: clampSkincareText(entry.note, SKINCARE_PRODUCT_NOTE_MAX).trim(),
        addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : '',
      }))
      .filter((entry) => entry.name);
  }

  function skincareSlotSteps(slot) {
    return state.skincare.routine.filter((step) => step.slot === slot);
  }

  function skincareSlotTicked(slot, iso) {
    const day = state.skincare.checks[iso] || {};
    return skincareSlotSteps(slot).filter((step) => day[step.id] === true).length;
  }

  function skincareTickedCount(iso) {
    return skincareSlotTicked('am', iso) + skincareSlotTicked('pm', iso);
  }

  function skincareAmComplete(iso) {
    const steps = skincareSlotSteps('am');
    const day = state.skincare.checks[iso] || {};
    return steps.length > 0 && steps.every((step) => day[step.id] === true);
  }

  function skincareAmStreak() {
    let cursor = todayISO();
    if (!skincareAmComplete(cursor)) cursor = addDaysISO(cursor, -1);
    let count = 0;
    while (skincareAmComplete(cursor)) {
      count += 1;
      cursor = addDaysISO(cursor, -1);
    }
    return count;
  }

  function skincareStatusLine() {
    const iso = todayISO();
    const amSteps = skincareSlotSteps('am');
    const pmSteps = skincareSlotSteps('pm');
    const streak = skincareAmStreak();
    const products = state.skincare.products.length;
    return `Morning ${skincareSlotTicked('am', iso)} of ${amSteps.length} · Evening ${skincareSlotTicked('pm', iso)} of ${pmSteps.length} · ${streak} day${streak === 1 ? '' : 's'} in a row · ${products} product${products === 1 ? '' : 's'} saved.`;
  }

  function skincareStepRow(step, day) {
    const id = step.id;
    const checked = day[id] === true;
    return `<div class="skincare-step">
      <label class="check-row">
        <input type="checkbox" id="skincare-step-${esc(id)}" data-skincare-step data-step="${esc(id)}"${checked ? ' checked' : ''}>
        <span>Done</span>
      </label>
      <label class="field" style="margin-top:0">
        <span class="sr-only">Step wording</span>
        <input id="skincare-text-${esc(id)}" type="text" maxlength="${SKINCARE_STEP_TEXT_MAX}" value="${esc(step.text)}" data-skincare-step-text data-step="${esc(id)}" aria-label="Step wording" autocomplete="off">
      </label>
    </div>`;
  }

  function skincareChecklistHTML() {
    const iso = todayISO();
    const day = state.skincare.checks[iso] || {};
    const am = skincareSlotSteps('am');
    const pm = skincareSlotSteps('pm');
    const ticked = skincareTickedCount(iso);
    const total = am.length + pm.length;
    const block = (title, steps, slot) => `<div class="card-soft">
        <div class="section-head"><h3>${title}</h3><span class="pill">${steps.filter((s) => day[s.id]).length} of ${steps.length}</span></div>
        <div class="stack" style="margin-top:12px">${steps.map((step) => skincareStepRow(step, day)).join('')}</div>
        <p class="field-help">${slot === 'am' ? 'Morning: keep it short enough to repeat.' : 'Evening: a simple close to the day.'}</p>
      </div>`;
    return `<section class="card">
        <div class="section-head"><h2>Morning and evening checklists</h2><span class="pill${ticked === total ? ' pill-ok' : ''}">${ticked} of ${total} today</span></div>
        <p class="lede">Tick a step when you do it, and reword any step that does not fit you. Ticks are saved for ${esc(formatLong(iso))} only; tomorrow starts empty.</p>
        <div class="stack" style="margin-top:16px">
          ${block('Morning', am, 'am')}
          ${block('Evening', pm, 'pm')}
        </div>
      </section>`;
  }

  function skincareTypeOption(type, selected) {
    return `<option value="${esc(type.value)}"${type.value === selected ? ' selected' : ''}>${esc(type.label)}</option>`;
  }

  function skincareProductItem(product) {
    const typeLabel = (SKINCARE_PRODUCT_TYPES.find((t) => t.value === product.type) || {}).label || 'Other';
    return `<div class="item skincare-product" data-product-id="${esc(product.id)}">
      <div class="item-body">
        <p class="item-date">${esc(typeLabel)}</p>
        <p class="item-text"><strong>${esc(product.name)}</strong></p>
        ${product.note ? `<p class="item-text">${esc(product.note)}</p>` : '<p class="item-text">No note added.</p>'}
        <details class="skincare-product-edit">
          <summary>Edit product</summary>
          <form data-form="skincare-product-edit" data-id="${esc(product.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Product name</span>
              <input id="skincare-edit-name-${esc(product.id)}" name="name" type="text" maxlength="${SKINCARE_PRODUCT_NAME_MAX}" value="${esc(product.name)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Type</span>
              <select id="skincare-edit-type-${esc(product.id)}" name="type">${SKINCARE_PRODUCT_TYPES.map((t) => skincareTypeOption(t, product.type)).join('')}</select>
            </label>
            <label class="field">
              <span class="field-label">Notes (optional)</span>
              <textarea id="skincare-edit-note-${esc(product.id)}" name="note" maxlength="${SKINCARE_PRODUCT_NOTE_MAX}">${esc(product.note)}</textarea>
            </label>
            <p class="field-error" data-skincare-edit-error hidden>Add a product name before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="skincare-edit-save-${esc(product.id)}" style="margin-top:12px">Save changes</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="skincare-product-remove" data-id="${esc(product.id)}" data-focus-key="skincare-product-${esc(product.id)}" aria-label="Delete ${esc(product.name)} from the product library">Delete</button>
    </div>`;
  }

  function skincareProductHTML() {
    const products = state.skincare.products.slice()
      .sort((a, b) => String(b.addedAt).localeCompare(String(a.addedAt)));
    return `<section class="card">
        <div class="section-head"><h2>Product library and notes</h2><span class="pill">${products.length} saved</span></div>
        <p class="lede">Keep the products you actually use, with the note you would want in the shop: what it is for and how it felt.</p>
        <form data-form="skincare-product" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Product name</span>
            <input id="skincare-product-name" name="name" type="text" maxlength="${SKINCARE_PRODUCT_NAME_MAX}" placeholder="e.g. Gentle cleanser" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Type</span>
            <select id="skincare-product-type" name="type">${SKINCARE_PRODUCT_TYPES.map((t) => skincareTypeOption(t, 'cleanser')).join('')}</select>
          </label>
          <label class="field">
            <span class="field-label">Notes (optional)</span>
            <textarea id="skincare-product-note" name="note" maxlength="${SKINCARE_PRODUCT_NOTE_MAX}" placeholder="e.g. Used at night, no stinging, replace in March"></textarea>
          </label>
          <p class="field-error" id="skincare-product-error" hidden>Add a product name before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="skincare-product-add" style="margin-top:16px">Save product</button>
        </form>
        ${products.length ? `<div class="item-list">${products.map((product) => skincareProductItem(product)).join('')}</div>` : '<p class="lede">No products saved yet. One appears here only after you save it.</p>'}
      </section>`;
  }

  function skincareMonthCells(iso) {
    const [year, month] = iso.split('-').map(Number);
    const firstWeekday = (new Date(`${iso.slice(0, 7)}-01T12:00:00Z`).getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push('<div class="skincare-day skincare-day-empty" aria-hidden="true"></div>');
    }
    for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
      const dayIso = `${iso.slice(0, 7)}-${pad(dayNum)}`;
      const amComplete = skincareAmComplete(dayIso);
      const classes = ['skincare-day'];
      if (dayIso === iso) classes.push('skincare-day-today');
      if (amComplete) classes.push('skincare-day-am');
      const label = `${formatLong(dayIso)} — ${amComplete ? 'morning checklist complete' : 'no complete morning checklist saved'}`;
      cells.push(`<div class="${classes.join(' ')}" data-date="${esc(dayIso)}" title="${esc(label)}" aria-label="${esc(label)}">
        <span class="skincare-day-num">${dayNum}</span>
        ${amComplete ? '<span class="skincare-day-dot" aria-hidden="true"></span>' : ''}
      </div>`);
    }
    return cells.join('');
  }

  function skincareCalendarHTML() {
    const iso = todayISO();
    const streak = skincareAmStreak();
    const monthLabel = (() => {
      try {
        return new Intl.DateTimeFormat('en-NZ', { month: 'long', year: 'numeric', timeZone: 'UTC' })
          .format(new Date(`${iso.slice(0, 7)}-01T12:00:00Z`));
      } catch (e) { return iso.slice(0, 7); }
    })();
    const heads = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      .map((day) => `<div class="skincare-calendar-head" aria-hidden="true">${day}</div>`).join('');
    const amTotal = skincareSlotSteps('am').length;
    return `<section class="card">
        <div class="section-head"><h2>Consistency calendar</h2><span class="pill${streak ? ' pill-ok' : ''}">${streak} day${streak === 1 ? '' : 's'} in a row</span></div>
        <p class="lede">${esc(monthLabel)}. A filled day with a dot marks a day where all ${amTotal} morning steps were ticked. Nothing is assessed.</p>
        <div class="skincare-calendar" role="group" aria-label="Skincare consistency for ${esc(monthLabel)}" style="margin-top:16px">${heads}${skincareMonthCells(iso)}</div>
        <p class="field-help">Consecutive days: ${streak}. Counted from saved morning checklists only, ending today or yesterday. Missing a day subtracts nothing from your saved products or notes.</p>
      </section>`;
  }

  function skincareToolkitHTML() {
    return `<section id="skincare-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Skincare toolkit</p>
        <h2 style="margin-top:8px">Your routine, products and consistency</h2>
        <p class="lede">A morning and evening checklist, a product library with your own notes, and a plain calendar of the mornings you kept. This organises what you enter; it does not assess your skin, score it or diagnose anything.</p>
        <p class="field-help">Saved in this browser with the rest of the demo. No account, no network call, no brand names and no skincare advice.</p>
      </section>
      ${skincareChecklistHTML()}
      ${skincareProductHTML()}
      ${skincareCalendarHTML()}
    </section>`;
  }

  function toggleSkincareStep(input) {
    const stepId = input.dataset.step;
    if (!SKINCARE_STEPS.some((step) => step.id === stepId)) return;
    const iso = todayISO();
    const day = state.skincare.checks[iso] || {};
    if (input.checked) day[stepId] = true;
    else delete day[stepId];
    if (Object.keys(day).length) state.skincare.checks[iso] = day;
    else delete state.skincare.checks[iso];
    save();
    renderCurrent();
    toast(input.checked ? 'Step ticked for today.' : 'Step unticked for today.');
  }

  function saveSkincareStepText(input) {
    const stepId = input.dataset.step;
    const step = state.skincare.routine.find((entry) => entry.id === stepId);
    if (!step) return;
    const value = clampSkincareText(input.value, SKINCARE_STEP_TEXT_MAX).trim();
    if (!value) {
      input.value = step.text;
      return;
    }
    step.text = value;
    save();
    toast('Step wording updated.');
  }

  function saveSkincareProduct() {
    const nameEl = $('#skincare-product-name');
    const typeEl = $('#skincare-product-type');
    const noteEl = $('#skincare-product-note');
    const error = $('#skincare-product-error');
    const name = nameEl ? clampSkincareText(nameEl.value, SKINCARE_PRODUCT_NAME_MAX).trim() : '';
    if (!name) {
      if (error) error.hidden = false;
      if (nameEl) nameEl.focus();
      return;
    }
    const type = typeEl && SKINCARE_PRODUCT_TYPES.some((t) => t.value === typeEl.value) ? typeEl.value : 'other';
    state.skincare.products.push({
      id: uid('skincare-product'),
      name,
      type,
      note: noteEl ? clampSkincareText(noteEl.value, SKINCARE_PRODUCT_NOTE_MAX).trim() : '',
      addedAt: new Date().toISOString(),
    });
    save();
    renderCurrent();
    toast('Product saved in this browser.');
  }

  function updateSkincareProduct(form) {
    const product = state.skincare.products.find((entry) => entry.id === form.dataset.id);
    if (!product) return;
    const nameField = form.elements.namedItem('name');
    const typeField = form.elements.namedItem('type');
    const noteField = form.elements.namedItem('note');
    const name = nameField ? clampSkincareText(nameField.value, SKINCARE_PRODUCT_NAME_MAX).trim() : '';
    const error = form.querySelector('[data-skincare-edit-error]');
    if (!name) {
      if (error) error.hidden = false;
      if (nameField) nameField.focus();
      return;
    }
    product.name = name;
    product.type = typeField && SKINCARE_PRODUCT_TYPES.some((t) => t.value === typeField.value) ? typeField.value : 'other';
    product.note = noteField ? clampSkincareText(noteField.value, SKINCARE_PRODUCT_NOTE_MAX).trim() : '';
    save();
    renderCurrent();
    toast('Product updated in this browser.');
  }

  function removeSkincareProduct(id) {
    state.skincare.products = state.skincare.products.filter((entry) => entry.id !== id);
    save();
    renderCurrent();
    toast('Product deleted.');
  }

  /* ---------- Hygiene & Products toolkit ---------- */

  function clampHygieneText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultHygiene() {
    return {
      version: 1,
      products: [],
      daily: HYGIENE_DAILY.map((step) => ({ id: step.id, text: step.text })),
      weekly: HYGIENE_WEEKLY.map((step) => ({ id: step.id, text: step.text })),
      replenish: [],
    };
  }

  function normalizeHygieneProducts(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `hygiene-product-${index}`),
        name: clampHygieneText(entry.name, HYGIENE_NAME_MAX).trim(),
        category: HYGIENE_CATEGORIES.some((c) => c.value === entry.category) ? entry.category : 'other',
        note: clampHygieneText(entry.note, HYGIENE_NOTE_MAX).trim(),
        addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : '',
      }))
      .filter((entry) => entry.name);
  }

  function normalizeHygieneRoutineList(raw, defaults) {
    if (!Array.isArray(raw)) return defaults.map((step) => ({ id: step.id, text: step.text }));
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `hygiene-step-${index}`),
        text: clampHygieneText(entry.text, HYGIENE_STEP_TEXT_MAX).trim(),
      }))
      .filter((entry) => entry.text);
  }

  function normalizeHygieneReplenish(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `hygiene-replenish-${index}`),
        name: clampHygieneText(entry.name, HYGIENE_NAME_MAX).trim(),
        low: entry.low === true,
        done: entry.done === true,
        addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : '',
      }))
      .filter((entry) => entry.name);
  }

  function loadHygiene() {
    const base = defaultHygiene();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(HYGIENE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        products: normalizeHygieneProducts(parsed.products),
        daily: normalizeHygieneRoutineList(parsed.daily, HYGIENE_DAILY),
        weekly: normalizeHygieneRoutineList(parsed.weekly, HYGIENE_WEEKLY),
        replenish: normalizeHygieneReplenish(parsed.replenish),
      };
    } catch (e) { return base; }
  }

  function hygieneCategoryLabel(value) {
    return (HYGIENE_CATEGORIES.find((c) => c.value === value) || {}).label || 'Other';
  }

  function hygieneStatusLine() {
    const products = hygiene.products.length;
    const steps = hygiene.daily.length + hygiene.weekly.length;
    const low = hygiene.replenish.filter((item) => item.low && !item.done).length;
    const restocked = hygiene.replenish.filter((item) => item.done).length;
    return `${products} product${products === 1 ? '' : 's'} on the shelf · ${steps} routine step${steps === 1 ? '' : 's'} · ${low} low or due · ${restocked} restocked.`;
  }

  function hygieneCategoryOption(category, selected) {
    return `<option value="${esc(category.value)}"${category.value === selected ? ' selected' : ''}>${esc(category.label)}</option>`;
  }

  function hygieneProductItem(product) {
    return `<div class="item hygiene-product" data-product-id="${esc(product.id)}">
      <div class="item-body">
        <p class="item-date">${esc(hygieneCategoryLabel(product.category))}</p>
        <p class="item-text"><strong>${esc(product.name)}</strong></p>
        ${product.note ? `<p class="item-text">${esc(product.note)}</p>` : '<p class="item-text">No note added.</p>'}
        <details class="skincare-product-edit">
          <summary>Edit product</summary>
          <form data-form="hygiene-product-edit" data-id="${esc(product.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Product name</span>
              <input id="hygiene-edit-name-${esc(product.id)}" name="name" type="text" maxlength="${HYGIENE_NAME_MAX}" value="${esc(product.name)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Category</span>
              <select id="hygiene-edit-category-${esc(product.id)}" name="category">${HYGIENE_CATEGORIES.map((c) => hygieneCategoryOption(c, product.category)).join('')}</select>
            </label>
            <label class="field">
              <span class="field-label">Notes (optional)</span>
              <textarea id="hygiene-edit-note-${esc(product.id)}" name="note" maxlength="${HYGIENE_NOTE_MAX}">${esc(product.note)}</textarea>
            </label>
            <p class="field-error" data-hygiene-edit-error hidden>Add a product name before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="hygiene-edit-save-${esc(product.id)}" style="margin-top:12px">Save changes</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="hygiene-product-remove" data-id="${esc(product.id)}" data-focus-key="hygiene-product-${esc(product.id)}" aria-label="Delete ${esc(product.name)} from the grooming shelf">Delete</button>
    </div>`;
  }

  function hygieneShelfHTML() {
    const total = hygiene.products.length;
    const groups = HYGIENE_CATEGORIES
      .map((category) => ({ category, items: hygiene.products.filter((p) => p.category === category.value) }))
      .filter((group) => group.items.length);
    return `<section class="card">
        <div class="section-head"><h2>Grooming shelf</h2><span class="pill">${total} saved</span></div>
        <p class="lede">Group what you use by category, with the note you would want in the shop. Nothing is bought, searched or linked here.</p>
        <form data-form="hygiene-product" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Product name</span>
            <input id="hygiene-product-name" name="name" type="text" maxlength="${HYGIENE_NAME_MAX}" placeholder="e.g. Body wash" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Category</span>
            <select id="hygiene-product-category" name="category">${HYGIENE_CATEGORIES.map((c) => hygieneCategoryOption(c, 'body')).join('')}</select>
          </label>
          <label class="field">
            <span class="field-label">Notes (optional)</span>
            <textarea id="hygiene-product-note" name="note" maxlength="${HYGIENE_NOTE_MAX}" placeholder="e.g. Unscented, buy the large one"></textarea>
          </label>
          <p class="field-error" id="hygiene-product-error" hidden>Add a product name before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="hygiene-product-add" style="margin-top:16px">Save product</button>
        </form>
        ${total
          ? `<div class="stack" style="margin-top:16px">${groups.map((group) => `<div class="hygiene-group" data-category="${esc(group.category.value)}">
              <div class="section-head"><h3>${esc(group.category.label)}</h3><span class="pill">${group.items.length}</span></div>
              <div class="item-list" style="margin-top:8px">${group.items.map((product) => hygieneProductItem(product)).join('')}</div>
            </div>`).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No products saved yet. One appears here only after you save it.</p>'}
      </section>`;
  }

  function hygieneRoutineRow(item, listKey, index, total) {
    const label = listKey === 'weekly' ? 'Weekly' : 'Daily';
    return `<div class="hygiene-routine" data-routine-id="${esc(item.id)}">
      <label class="field" style="margin-top:0">
        <span class="sr-only">${label} routine step ${index + 1}</span>
        <input id="hygiene-${listKey}-text-${esc(item.id)}" type="text" maxlength="${HYGIENE_STEP_TEXT_MAX}" value="${esc(item.text)}" data-hygiene-routine-text data-list="${listKey}" data-id="${esc(item.id)}" autocomplete="off">
      </label>
      <div class="hygiene-routine-actions">
        <button class="btn btn-text btn-sm" type="button" data-action="hygiene-routine-up" data-list="${listKey}" data-id="${esc(item.id)}" data-focus-key="hygiene-${listKey}-up-${esc(item.id)}" aria-label="Move ${esc(item.text)} up"${index === 0 ? ' disabled' : ''}>Up</button>
        <button class="btn btn-text btn-sm" type="button" data-action="hygiene-routine-down" data-list="${listKey}" data-id="${esc(item.id)}" data-focus-key="hygiene-${listKey}-down-${esc(item.id)}" aria-label="Move ${esc(item.text)} down"${index === total - 1 ? ' disabled' : ''}>Down</button>
        <button class="btn btn-text btn-sm" type="button" data-action="hygiene-routine-remove" data-list="${listKey}" data-id="${esc(item.id)}" data-focus-key="hygiene-${listKey}-remove-${esc(item.id)}" aria-label="Remove ${esc(item.text)} from the ${listKey} routine">Remove</button>
      </div>
    </div>`;
  }

  function hygieneRoutineHTML(listKey, title, hint) {
    const items = hygiene[listKey];
    return `<div class="card-soft hygiene-routine-list" data-list="${listKey}">
        <div class="section-head"><h3>${title}</h3><span class="pill">${items.length} step${items.length === 1 ? '' : 's'}</span></div>
        <p class="field-help">${hint}</p>
        <div class="stack" style="margin-top:12px">${items.map((item, index) => hygieneRoutineRow(item, listKey, index, items.length)).join('')}</div>
        <form data-form="hygiene-routine" data-list="${listKey}" novalidate style="margin-top:12px">
          <label class="field" style="margin-top:0">
            <span class="sr-only">New ${listKey} routine step</span>
            <input id="hygiene-${listKey}-new" name="text" type="text" maxlength="${HYGIENE_STEP_TEXT_MAX}" placeholder="Add a ${listKey} step" autocomplete="off">
          </label>
          <button class="btn btn-secondary btn-block btn-sm" type="submit" data-focus-key="hygiene-${listKey}-add" style="margin-top:8px">Add ${listKey} step</button>
        </form>
      </div>`;
  }

  function hygieneReplenishItem(item) {
    const stateWord = item.done ? 'Restocked' : (item.low ? 'Low' : 'In stock');
    const pillClass = item.done ? 'pill pill-ok' : (item.low ? 'pill pill-warn' : 'pill');
    return `<div class="item hygiene-replenish" data-replenish-id="${esc(item.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-text"><strong>${esc(item.name)}</strong></p><span class="${pillClass}">${stateWord}</span></div>
        <div class="hygiene-flags">
          <label class="check-row"><input type="checkbox" data-hygiene-low data-id="${esc(item.id)}"${item.low ? ' checked' : ''}><span>Running low</span></label>
          <label class="check-row"><input type="checkbox" data-hygiene-restocked data-id="${esc(item.id)}"${item.done ? ' checked' : ''}><span>Restocked</span></label>
        </div>
      </div>
      <button class="btn btn-text" type="button" data-action="hygiene-replenish-remove" data-id="${esc(item.id)}" data-focus-key="hygiene-replenish-${esc(item.id)}" aria-label="Delete ${esc(item.name)} from the restock list">Delete</button>
    </div>`;
  }

  function hygieneReplenishHTML() {
    const items = hygiene.replenish;
    return `<section class="card">
        <div class="section-head"><h2>Replenishment checklist</h2><span class="pill">${items.length} tracked</span></div>
        <p class="lede">Flag what is running low, then tick Restocked when you replace it. The list stays in this browser and nothing is ordered.</p>
        <form data-form="hygiene-replenish" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Item to track</span>
            <input id="hygiene-replenish-name" name="name" type="text" maxlength="${HYGIENE_NAME_MAX}" placeholder="e.g. Deodorant" autocomplete="off">
          </label>
          <p class="field-error" id="hygiene-replenish-error" hidden>Add an item name before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="hygiene-replenish-add" style="margin-top:16px">Add to restock list</button>
        </form>
        ${items.length ? `<div class="item-list">${items.map((item) => hygieneReplenishItem(item)).join('')}</div>` : '<p class="lede">No items tracked yet. Add one when it is getting low.</p>'}
      </section>`;
  }

  function hygieneToolkitHTML() {
    return `<section id="hygiene-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Hygiene &amp; Products toolkit</p>
        <h2 style="margin-top:8px">Your shelf, routines and restock list</h2>
        <p class="lede">A categorized grooming shelf, two routines you can reword and reorder, and a checklist for what needs replacing. This organises what you enter; it does not assess your body or recommend products.</p>
        <p class="field-help">Saved in this browser only. No account, no network call and no brand names or health claims.</p>
      </section>
      ${hygieneShelfHTML()}
      <section class="card">
        <div class="section-head"><h2>Daily and weekly routines</h2><span class="pill">${hygiene.daily.length + hygiene.weekly.length} steps</span></div>
        <p class="lede">Two lists you control: daily basics and weekly upkeep. Reword any step, reorder with Up and Down, or remove what does not fit.</p>
        <div class="stack" style="margin-top:16px">
          ${hygieneRoutineHTML('daily', 'Daily routine', 'Every day. Keep it short enough to repeat.')}
          ${hygieneRoutineHTML('weekly', 'Weekly routine', 'Once a week, or as needed.')}
        </div>
      </section>
      ${hygieneReplenishHTML()}
    </section>`;
  }

  function saveHygieneProduct() {
    const nameEl = $('#hygiene-product-name');
    const categoryEl = $('#hygiene-product-category');
    const noteEl = $('#hygiene-product-note');
    const error = $('#hygiene-product-error');
    const name = nameEl ? clampHygieneText(nameEl.value, HYGIENE_NAME_MAX).trim() : '';
    if (!name) {
      if (error) error.hidden = false;
      if (nameEl) nameEl.focus();
      return;
    }
    const category = categoryEl && HYGIENE_CATEGORIES.some((c) => c.value === categoryEl.value) ? categoryEl.value : 'other';
    hygiene.products.push({
      id: uid('hygiene-product'),
      name,
      category,
      note: noteEl ? clampHygieneText(noteEl.value, HYGIENE_NOTE_MAX).trim() : '',
      addedAt: new Date().toISOString(),
    });
    saveHygiene();
    renderCurrent();
    toast('Product saved on your grooming shelf.');
  }

  function updateHygieneProduct(form) {
    const product = hygiene.products.find((entry) => entry.id === form.dataset.id);
    if (!product) return;
    const nameField = form.elements.namedItem('name');
    const categoryField = form.elements.namedItem('category');
    const noteField = form.elements.namedItem('note');
    const name = nameField ? clampHygieneText(nameField.value, HYGIENE_NAME_MAX).trim() : '';
    const error = form.querySelector('[data-hygiene-edit-error]');
    if (!name) {
      if (error) error.hidden = false;
      if (nameField) nameField.focus();
      return;
    }
    product.name = name;
    product.category = categoryField && HYGIENE_CATEGORIES.some((c) => c.value === categoryField.value) ? categoryField.value : 'other';
    product.note = noteField ? clampHygieneText(noteField.value, HYGIENE_NOTE_MAX).trim() : '';
    saveHygiene();
    renderCurrent();
    toast('Product updated on your grooming shelf.');
  }

  function removeHygieneProduct(id) {
    hygiene.products = hygiene.products.filter((entry) => entry.id !== id);
    saveHygiene();
    renderCurrent();
    toast('Product deleted from the shelf.');
  }

  function addHygieneRoutine(form) {
    const listKey = form.dataset.list === 'weekly' ? 'weekly' : 'daily';
    const field = form.elements.namedItem('text');
    const value = field ? clampHygieneText(field.value, HYGIENE_STEP_TEXT_MAX).trim() : '';
    if (!value) {
      if (field) field.focus();
      return;
    }
    hygiene[listKey].push({ id: uid(`hygiene-${listKey}`), text: value });
    saveHygiene();
    renderCurrent();
    toast(`${listKey === 'weekly' ? 'Weekly' : 'Daily'} routine step added.`);
  }

  function saveHygieneRoutineText(input) {
    const listKey = input.dataset.list === 'weekly' ? 'weekly' : 'daily';
    const item = hygiene[listKey].find((entry) => entry.id === input.dataset.id);
    if (!item) return;
    const value = clampHygieneText(input.value, HYGIENE_STEP_TEXT_MAX).trim();
    if (!value) {
      input.value = item.text;
      return;
    }
    item.text = value;
    saveHygiene();
    toast('Routine step updated.');
  }

  function moveHygieneRoutine(listKey, id, delta) {
    const list = listKey === 'weekly' ? hygiene.weekly : hygiene.daily;
    const index = list.findIndex((entry) => entry.id === id);
    const target = index + delta;
    if (index < 0 || target < 0 || target >= list.length) return;
    const [item] = list.splice(index, 1);
    list.splice(target, 0, item);
    saveHygiene();
    renderCurrent();
    toast('Routine step reordered.');
  }

  function removeHygieneRoutine(listKey, id) {
    const key = listKey === 'weekly' ? 'weekly' : 'daily';
    hygiene[key] = hygiene[key].filter((entry) => entry.id !== id);
    saveHygiene();
    renderCurrent();
    toast('Routine step removed.');
  }

  function addHygieneReplenish() {
    const nameEl = $('#hygiene-replenish-name');
    const error = $('#hygiene-replenish-error');
    const name = nameEl ? clampHygieneText(nameEl.value, HYGIENE_NAME_MAX).trim() : '';
    if (!name) {
      if (error) error.hidden = false;
      if (nameEl) nameEl.focus();
      return;
    }
    hygiene.replenish.push({
      id: uid('hygiene-replenish'),
      name,
      low: true,
      done: false,
      addedAt: new Date().toISOString(),
    });
    saveHygiene();
    renderCurrent();
    toast('Item added to the restock list.');
  }

  function toggleHygieneLow(input) {
    const item = hygiene.replenish.find((entry) => entry.id === input.dataset.id);
    if (!item) return;
    item.low = input.checked;
    if (item.low) item.done = false;
    saveHygiene();
    renderCurrent();
    toast(item.low ? 'Marked as running low.' : 'Marked as in stock.');
  }

  function toggleHygieneRestocked(input) {
    const item = hygiene.replenish.find((entry) => entry.id === input.dataset.id);
    if (!item) return;
    item.done = input.checked;
    if (item.done) item.low = false;
    saveHygiene();
    renderCurrent();
    toast(item.done ? 'Marked as restocked.' : 'Restocked mark cleared.');
  }

  function removeHygieneReplenish(id) {
    hygiene.replenish = hygiene.replenish.filter((entry) => entry.id !== id);
    saveHygiene();
    renderCurrent();
    toast('Item removed from the restock list.');
  }

  /* ---------- Fashion toolkit ---------- */

  function clampFashionText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultFashion() {
    return { version: 1, wardrobe: [], outfits: [] };
  }

  function normalizeFashionWardrobe(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `fashion-item-${index}`),
        name: clampFashionText(entry.name, FASHION_NAME_MAX).trim(),
        category: FASHION_CATEGORIES.some((c) => c.value === entry.category) ? entry.category : 'other',
        colour: clampFashionText(entry.colour, FASHION_COLOUR_MAX).trim(),
        note: clampFashionText(entry.note, FASHION_NOTE_MAX).trim(),
        addedAt: typeof entry.addedAt === 'string' ? entry.addedAt : '',
      }))
      .filter((entry) => entry.name);
  }

  function normalizeFashionOutfits(raw, wardrobe) {
    if (!Array.isArray(raw)) return [];
    const known = new Set(wardrobe.map((item) => item.id));
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `fashion-outfit-${index}`),
        name: clampFashionText(entry.name, FASHION_NAME_MAX).trim(),
        occasion: FASHION_OCCASIONS.some((o) => o.value === entry.occasion) ? entry.occasion : 'everyday',
        itemIds: Array.isArray(entry.itemIds)
          ? Array.from(new Set(entry.itemIds.map((id) => String(id)).filter((id) => known.has(id))))
          : [],
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
      }))
      .filter((entry) => entry.name);
  }

  function loadFashion() {
    const base = defaultFashion();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(FASHION_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      const wardrobe = normalizeFashionWardrobe(parsed.wardrobe);
      return {
        version: 1,
        wardrobe,
        outfits: normalizeFashionOutfits(parsed.outfits, wardrobe),
      };
    } catch (e) { return base; }
  }

  function fashionCategoryLabel(value) {
    return (FASHION_CATEGORIES.find((c) => c.value === value) || {}).label || 'Other';
  }

  function fashionOccasionLabel(value) {
    return (FASHION_OCCASIONS.find((o) => o.value === value) || {}).label || 'Everyday';
  }

  function fashionStatusLine() {
    const items = fashion.wardrobe.length;
    const outfits = fashion.outfits.length;
    const occasions = new Set(fashion.outfits.map((outfit) => outfit.occasion)).size;
    return `${items} wardrobe item${items === 1 ? '' : 's'} · ${outfits} saved outfit${outfits === 1 ? '' : 's'} · ${occasions} occasion${occasions === 1 ? '' : 's'} covered.`;
  }

  function fashionCategoryOption(category, selected) {
    return `<option value="${esc(category.value)}"${category.value === selected ? ' selected' : ''}>${esc(category.label)}</option>`;
  }

  function fashionOccasionOption(occasion, selected) {
    return `<option value="${esc(occasion.value)}"${occasion.value === selected ? ' selected' : ''}>${esc(occasion.label)}</option>`;
  }

  function fashionItemCard(item) {
    const meta = [fashionCategoryLabel(item.category), item.colour].filter(Boolean).join(' · ');
    return `<div class="item fashion-item" data-wardrobe-id="${esc(item.id)}">
      <div class="item-body">
        <p class="item-date">${esc(meta)}</p>
        <p class="item-text"><strong>${esc(item.name)}</strong></p>
        ${item.note ? `<p class="item-text">${esc(item.note)}</p>` : '<p class="item-text">No note added.</p>'}
        <details class="skincare-product-edit">
          <summary>Edit item</summary>
          <form data-form="fashion-item-edit" data-id="${esc(item.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Item name</span>
              <input id="fashion-edit-name-${esc(item.id)}" name="name" type="text" maxlength="${FASHION_NAME_MAX}" value="${esc(item.name)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Category</span>
              <select id="fashion-edit-category-${esc(item.id)}" name="category">${FASHION_CATEGORIES.map((c) => fashionCategoryOption(c, item.category)).join('')}</select>
            </label>
            <label class="field">
              <span class="field-label">Colour (optional)</span>
              <input id="fashion-edit-colour-${esc(item.id)}" name="colour" type="text" maxlength="${FASHION_COLOUR_MAX}" value="${esc(item.colour)}" placeholder="e.g. Navy" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Notes (optional)</span>
              <textarea id="fashion-edit-note-${esc(item.id)}" name="note" maxlength="${FASHION_NOTE_MAX}">${esc(item.note)}</textarea>
            </label>
            <p class="field-error" data-fashion-edit-error hidden>Add an item name before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="fashion-edit-save-${esc(item.id)}" style="margin-top:12px">Save changes</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="fashion-item-remove" data-id="${esc(item.id)}" data-focus-key="fashion-item-${esc(item.id)}" aria-label="Delete ${esc(item.name)} from the wardrobe">Delete</button>
    </div>`;
  }

  function fashionGalleryHTML() {
    const total = fashion.wardrobe.length;
    const groups = FASHION_CATEGORIES
      .map((category) => ({ category, items: fashion.wardrobe.filter((item) => item.category === category.value) }))
      .filter((group) => group.items.length);
    return `<section class="card">
        <div class="section-head"><h2>Wardrobe gallery</h2><span class="pill">${total} saved</span></div>
        <p class="lede">Every piece you own, grouped by layer. Add what you actually wear, with the colour and note you would want while getting dressed. Nothing is uploaded, bought or linked here.</p>
        <form data-form="fashion-item" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Item name</span>
            <input id="fashion-item-name" name="name" type="text" maxlength="${FASHION_NAME_MAX}" placeholder="e.g. Navy overshirt" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Category</span>
            <select id="fashion-item-category" name="category">${FASHION_CATEGORIES.map((c) => fashionCategoryOption(c, 'top')).join('')}</select>
          </label>
          <label class="field">
            <span class="field-label">Colour (optional)</span>
            <input id="fashion-item-colour" name="colour" type="text" maxlength="${FASHION_COLOUR_MAX}" placeholder="e.g. Navy" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Notes (optional)</span>
            <textarea id="fashion-item-note" name="note" maxlength="${FASHION_NOTE_MAX}" placeholder="e.g. Fits well at the shoulders, needs hemming"></textarea>
          </label>
          <p class="field-error" id="fashion-item-error" hidden>Add an item name before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="fashion-item-add" style="margin-top:16px">Save wardrobe item</button>
        </form>
        ${total
          ? `<div class="fashion-gallery">${groups.map((group) => `<div class="fashion-group" data-category="${esc(group.category.value)}">
              <div class="section-head"><h3>${esc(group.category.label)}</h3><span class="pill">${group.items.length}</span></div>
              <div class="fashion-grid">${group.items.map((item) => fashionItemCard(item)).join('')}</div>
            </div>`).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No wardrobe items saved yet. One appears here only after you save it.</p>'}
      </section>`;
  }

  function fashionPieceField(category) {
    const items = fashion.wardrobe.filter((item) => item.category === category.value);
    return `<label class="field" style="margin-top:0">
      <span class="field-label">${esc(category.label)}</span>
      <select id="fashion-piece-${esc(category.value)}" name="piece-${esc(category.value)}" data-fashion-piece="${esc(category.value)}">
        <option value="">No ${esc(category.label.toLowerCase())}</option>
        ${items.map((item) => `<option value="${esc(item.id)}">${esc(item.name)}</option>`).join('')}
      </select>
    </label>`;
  }

  function fashionBuilderHTML() {
    const total = fashion.wardrobe.length;
    return `<section class="card">
        <div class="section-head"><h2>Outfit builder</h2><span class="pill">${FASHION_OCCASIONS.length} occasions</span></div>
        <p class="lede">Name an outfit, pick the occasion, then choose one piece per layer from your wardrobe. The occasion is a label you choose; the app does not judge the dress code.</p>
        ${total
          ? `<form data-form="fashion-outfit" novalidate style="margin-top:16px">
              <label class="field" style="margin-top:0">
                <span class="field-label">Outfit name</span>
                <input id="fashion-outfit-name" name="name" type="text" maxlength="${FASHION_NAME_MAX}" placeholder="e.g. Friday drinks" autocomplete="off">
              </label>
              <label class="field">
                <span class="field-label">Occasion</span>
                <select id="fashion-outfit-occasion" name="occasion">${FASHION_OCCASIONS.map((o) => fashionOccasionOption(o, 'everyday')).join('')}</select>
              </label>
              <div class="fashion-pieces">${FASHION_CATEGORIES.map((category) => fashionPieceField(category)).join('')}</div>
              <p class="field-error" id="fashion-outfit-error" hidden>Add an outfit name and choose at least one piece.</p>
              <button class="btn btn-primary btn-block" type="submit" data-focus-key="fashion-outfit-add" style="margin-top:16px">Save outfit</button>
            </form>`
          : '<p class="lede" style="margin-top:16px">No pieces to choose yet. Save a wardrobe item first, then build an outfit.</p>'}
      </section>`;
  }

  function fashionOutfitCard(outfit) {
    const byId = new Map(fashion.wardrobe.map((item) => [item.id, item]));
    const pieces = outfit.itemIds.map((id) => byId.get(id)).filter(Boolean);
    return `<article class="item fashion-outfit" data-outfit-id="${esc(outfit.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-date">${esc(fashionOccasionLabel(outfit.occasion))}</p><span class="pill">${pieces.length} piece${pieces.length === 1 ? '' : 's'}</span></div>
        <p class="item-text"><strong>${esc(outfit.name)}</strong></p>
        ${pieces.length
          ? `<div class="badge-list">${pieces.map((piece) => `<span class="badge">${esc(fashionCategoryLabel(piece.category))}: ${esc(piece.name)}</span>`).join('')}</div>`
          : '<p class="item-text">No pieces saved.</p>'}
      </div>
      <button class="btn btn-text" type="button" data-action="fashion-outfit-remove" data-id="${esc(outfit.id)}" data-focus-key="fashion-outfit-${esc(outfit.id)}" aria-label="Delete ${esc(outfit.name)} from saved outfits">Delete</button>
    </article>`;
  }

  function fashionOutfitsHTML() {
    const outfits = fashion.outfits;
    return `<section class="card">
        <div class="section-head"><h2>Saved outfits</h2><span class="pill">${outfits.length} saved</span></div>
        <p class="lede">The collection you built for different occasions. Deleting a wardrobe item also removes it from any outfit that used it.</p>
        ${outfits.length
          ? `<div class="item-list">${outfits.map((outfit) => fashionOutfitCard(outfit)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No outfits saved yet. Build one above when you want a combination kept.</p>'}
      </section>`;
  }

  function fashionToolkitHTML() {
    return `<section id="fashion-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Fashion toolkit</p>
        <h2 style="margin-top:8px">Your wardrobe, outfits and occasions</h2>
        <p class="lede">A wardrobe gallery, a builder that keeps outfits for different occasions, and a saved collection. This organises what you own; it does not shop, rate your body or recommend brands.</p>
        <p class="field-help">Saved in this browser only. No uploads, no account, no network call and no prices.</p>
      </section>
      ${fashionGalleryHTML()}
      ${fashionBuilderHTML()}
      ${fashionOutfitsHTML()}
    </section>`;
  }

  function saveFashionItem() {
    const nameEl = $('#fashion-item-name');
    const categoryEl = $('#fashion-item-category');
    const colourEl = $('#fashion-item-colour');
    const noteEl = $('#fashion-item-note');
    const error = $('#fashion-item-error');
    const name = nameEl ? clampFashionText(nameEl.value, FASHION_NAME_MAX).trim() : '';
    if (!name) {
      if (error) error.hidden = false;
      if (nameEl) nameEl.focus();
      return;
    }
    fashion.wardrobe.push({
      id: uid('fashion-item'),
      name,
      category: categoryEl && FASHION_CATEGORIES.some((c) => c.value === categoryEl.value) ? categoryEl.value : 'other',
      colour: colourEl ? clampFashionText(colourEl.value, FASHION_COLOUR_MAX).trim() : '',
      note: noteEl ? clampFashionText(noteEl.value, FASHION_NOTE_MAX).trim() : '',
      addedAt: new Date().toISOString(),
    });
    saveFashion();
    renderCurrent();
    toast('Wardrobe item saved.');
  }

  function updateFashionItem(form) {
    const item = fashion.wardrobe.find((entry) => entry.id === form.dataset.id);
    if (!item) return;
    const nameField = form.elements.namedItem('name');
    const categoryField = form.elements.namedItem('category');
    const colourField = form.elements.namedItem('colour');
    const noteField = form.elements.namedItem('note');
    const name = nameField ? clampFashionText(nameField.value, FASHION_NAME_MAX).trim() : '';
    const error = form.querySelector('[data-fashion-edit-error]');
    if (!name) {
      if (error) error.hidden = false;
      if (nameField) nameField.focus();
      return;
    }
    item.name = name;
    item.category = categoryField && FASHION_CATEGORIES.some((c) => c.value === categoryField.value) ? categoryField.value : 'other';
    item.colour = colourField ? clampFashionText(colourField.value, FASHION_COLOUR_MAX).trim() : '';
    item.note = noteField ? clampFashionText(noteField.value, FASHION_NOTE_MAX).trim() : '';
    saveFashion();
    renderCurrent();
    toast('Wardrobe item updated.');
  }

  function removeFashionItem(id) {
    fashion.wardrobe = fashion.wardrobe.filter((entry) => entry.id !== id);
    fashion.outfits.forEach((outfit) => {
      outfit.itemIds = outfit.itemIds.filter((itemId) => itemId !== id);
    });
    saveFashion();
    renderCurrent();
    toast('Wardrobe item deleted.');
  }

  function saveFashionOutfit() {
    const nameEl = $('#fashion-outfit-name');
    const occasionEl = $('#fashion-outfit-occasion');
    const error = $('#fashion-outfit-error');
    const name = nameEl ? clampFashionText(nameEl.value, FASHION_NAME_MAX).trim() : '';
    const itemIds = Array.from(new Set($$('[data-fashion-piece]')
      .map((select) => select.value)
      .filter(Boolean)));
    if (!name || !itemIds.length) {
      if (error) error.hidden = false;
      if (nameEl && !name) nameEl.focus();
      return;
    }
    fashion.outfits.push({
      id: uid('fashion-outfit'),
      name,
      occasion: occasionEl && FASHION_OCCASIONS.some((o) => o.value === occasionEl.value) ? occasionEl.value : 'everyday',
      itemIds,
      createdAt: new Date().toISOString(),
    });
    saveFashion();
    renderCurrent();
    toast('Outfit saved.');
  }

  function removeFashionOutfit(id) {
    fashion.outfits = fashion.outfits.filter((entry) => entry.id !== id);
    saveFashion();
    renderCurrent();
    toast('Outfit deleted.');
  }

  /* ---------- Puberty notebook ---------- */

  function clampPubertyText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultPuberty() {
    return {
      version: 1,
      terms: PUBERTY_STARTER_TERMS.map((entry) => ({ ...entry })),
      resources: PUBERTY_STARTER_RESOURCES.map((entry) => ({ ...entry })),
      questions: [],
    };
  }

  function normalizePubertyTerms(raw) {
    if (!Array.isArray(raw)) return defaultPuberty().terms;
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `puberty-term-${index}`),
        term: clampPubertyText(entry.term, PUBERTY_TERM_MAX).trim(),
        definition: clampPubertyText(entry.definition, PUBERTY_DEFINITION_MAX).trim(),
      }))
      .filter((entry) => entry.term && entry.definition);
  }

  function normalizePubertyUrl(raw) {
    const value = clampPubertyText(raw, PUBERTY_RESOURCE_URL_MAX).trim();
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (e) { return ''; }
  }

  function normalizePubertyResources(raw) {
    if (!Array.isArray(raw)) return defaultPuberty().resources;
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `puberty-resource-${index}`),
        title: clampPubertyText(entry.title, PUBERTY_RESOURCE_TITLE_MAX).trim(),
        publisher: clampPubertyText(entry.publisher, PUBERTY_RESOURCE_PUBLISHER_MAX).trim(),
        url: normalizePubertyUrl(entry.url),
        note: clampPubertyText(entry.note, PUBERTY_RESOURCE_NOTE_MAX).trim(),
        read: entry.read === true,
      }))
      .filter((entry) => entry.title && entry.url);
  }

  function normalizePubertyQuestions(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `puberty-question-${index}`),
        text: clampPubertyText(entry.text, PUBERTY_QUESTION_MAX).trim(),
        professional: PUBERTY_PROFESSIONALS.some((p) => p.value === entry.professional) ? entry.professional : 'gp',
        note: clampPubertyText(entry.note, PUBERTY_NOTE_MAX).trim(),
        status: PUBERTY_QUESTION_STATUSES.some((s) => s.value === entry.status) ? entry.status : 'open',
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
      }))
      .filter((entry) => entry.text);
  }

  function loadPuberty() {
    const base = defaultPuberty();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(PUBERTY_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        terms: normalizePubertyTerms(parsed.terms),
        resources: normalizePubertyResources(parsed.resources),
        questions: normalizePubertyQuestions(parsed.questions),
      };
    } catch (e) { return base; }
  }

  function pubertyProfessionalLabel(value) {
    return (PUBERTY_PROFESSIONALS.find((p) => p.value === value) || {}).label || 'GP or doctor';
  }

  function pubertyStatusLabel(value) {
    return (PUBERTY_QUESTION_STATUSES.find((s) => s.value === value) || {}).label || 'Open';
  }

  function pubertyStatusLine() {
    const terms = puberty.terms.length;
    const resources = puberty.resources.length;
    const read = puberty.resources.filter((entry) => entry.read).length;
    const open = puberty.questions.filter((entry) => entry.status === 'open').length;
    return `${terms} glossary term${terms === 1 ? '' : 's'} · ${read} of ${resources} resource${resources === 1 ? '' : 's'} read · ${open} open question${open === 1 ? '' : 's'}.`;
  }

  function pubertyGlossaryCard(term) {
    return `<article class="item puberty-term" data-term-id="${esc(term.id)}">
      <div class="item-body">
        <p class="item-text"><strong>${esc(term.term)}</strong></p>
        <p class="item-text puberty-definition">${esc(term.definition)}</p>
        <details class="skincare-product-edit">
          <summary>Edit term</summary>
          <form data-form="puberty-term-edit" data-id="${esc(term.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Term</span>
              <input id="puberty-edit-term-${esc(term.id)}" name="term" type="text" maxlength="${PUBERTY_TERM_MAX}" value="${esc(term.term)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Definition</span>
              <textarea id="puberty-edit-definition-${esc(term.id)}" name="definition" maxlength="${PUBERTY_DEFINITION_MAX}">${esc(term.definition)}</textarea>
            </label>
            <p class="field-error" data-puberty-edit-error hidden>Add both a term and a definition.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="puberty-edit-save-${esc(term.id)}" style="margin-top:12px">Save term</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="puberty-term-remove" data-id="${esc(term.id)}" data-focus-key="puberty-term-${esc(term.id)}" aria-label="Delete glossary term ${esc(term.term)}">Delete</button>
    </article>`;
  }

  function pubertyGlossaryHTML() {
    const terms = puberty.terms;
    return `<section class="card" id="puberty-glossary">
        <div class="section-head"><h2>Glossary</h2><span class="pill">${terms.length} term${terms.length === 1 ? '' : 's'}</span></div>
        <p class="lede">Starter terms in plain language. Replace or extend them with the terms your class covers; this is general education, not a class transcript or medical advice.</p>
        <form data-form="puberty-term" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Term</span>
            <input id="puberty-term-name" name="term" type="text" maxlength="${PUBERTY_TERM_MAX}" placeholder="e.g. Growth spurt" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Plain-language definition</span>
            <textarea id="puberty-term-definition" name="definition" maxlength="${PUBERTY_DEFINITION_MAX}" placeholder="Explain the term in your own words; no treatment advice."></textarea>
          </label>
          <p class="field-error" id="puberty-term-error" hidden>Add both a term and a definition.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="puberty-term-add" style="margin-top:16px">Add glossary term</button>
        </form>
        ${terms.length
          ? `<div class="item-list">${terms.map((term) => pubertyGlossaryCard(term)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No glossary terms saved. Add your first term above.</p>'}
      </section>`;
  }

  function pubertyResourceCard(resource) {
    return `<article class="item puberty-resource" data-resource-id="${esc(resource.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-date">${esc(resource.publisher || 'Publisher not set')}</p><span class="pill${resource.read ? ' pill-ok' : ''}">${resource.read ? 'Read' : 'Unread'}</span></div>
        <p class="item-text"><a href="${esc(resource.url)}" target="_blank" rel="noopener noreferrer">${esc(resource.title)}</a></p>
        ${resource.note ? `<p class="item-text">${esc(resource.note)}</p>` : ''}
        <label class="check-row" style="margin-top:8px">
          <input type="checkbox" data-puberty-resource-read data-id="${esc(resource.id)}"${resource.read ? ' checked' : ''}>
          <span>Mark as read</span>
        </label>
      </div>
      <button class="btn btn-text" type="button" data-action="puberty-resource-remove" data-id="${esc(resource.id)}" data-focus-key="puberty-resource-${esc(resource.id)}" aria-label="Delete resource ${esc(resource.title)}">Delete</button>
    </article>`;
  }

  function pubertyResourcesHTML() {
    const resources = puberty.resources;
    const read = resources.filter((entry) => entry.read).length;
    return `<section class="card" id="puberty-resources">
        <div class="section-head"><h2>Trusted-resource reading list</h2><span class="pill">${read} of ${resources.length} read</span></div>
        <p class="lede">Starter links from public health services and medical libraries. Each opens in a new tab; this app does not load or track external pages.</p>
        <form data-form="puberty-resource" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Resource title</span>
            <input id="puberty-resource-title" name="title" type="text" maxlength="${PUBERTY_RESOURCE_TITLE_MAX}" placeholder="e.g. Puberty guide" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Publisher</span>
            <input id="puberty-resource-publisher" name="publisher" type="text" maxlength="${PUBERTY_RESOURCE_PUBLISHER_MAX}" placeholder="e.g. Health Navigator NZ" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Full web address</span>
            <input id="puberty-resource-url" name="url" type="url" maxlength="${PUBERTY_RESOURCE_URL_MAX}" placeholder="https://" autocomplete="off" spellcheck="false">
          </label>
          <label class="field">
            <span class="field-label">Why it is useful (optional)</span>
            <textarea id="puberty-resource-note" name="note" maxlength="${PUBERTY_RESOURCE_NOTE_MAX}" placeholder="e.g. Plain-language overview from a public health service"></textarea>
          </label>
          <p class="field-error" id="puberty-resource-error" hidden>Add a title and a full http:// or https:// address.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="puberty-resource-add" style="margin-top:16px">Add trusted resource</button>
        </form>
        ${resources.length
          ? `<div class="item-list">${resources.map((resource) => pubertyResourceCard(resource)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No resources saved. Add a trusted source above.</p>'}
      </section>`;
  }

  function pubertyQuestionCard(question) {
    const pillClass = question.status === 'answered' ? ' pill-ok' : (question.status === 'asked' ? ' pill-warn' : '');
    return `<article class="item puberty-question" data-question-id="${esc(question.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-date">${esc(pubertyProfessionalLabel(question.professional))}</p><span class="pill${pillClass}">${esc(pubertyStatusLabel(question.status))}</span></div>
        <p class="item-text"><strong>${esc(question.text)}</strong></p>
        ${question.note ? `<p class="item-text">${esc(question.note)}</p>` : ''}
        <label class="field" style="margin-top:12px">
          <span class="field-label">Status</span>
          <select data-puberty-question-status data-id="${esc(question.id)}">
            ${PUBERTY_QUESTION_STATUSES.map((status) => `<option value="${esc(status.value)}"${status.value === question.status ? ' selected' : ''}>${esc(status.label)}</option>`).join('')}
          </select>
        </label>
        <details class="skincare-product-edit">
          <summary>Edit question</summary>
          <form data-form="puberty-question-edit" data-id="${esc(question.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Question</span>
              <textarea id="puberty-edit-question-${esc(question.id)}" name="text" maxlength="${PUBERTY_QUESTION_MAX}">${esc(question.text)}</textarea>
            </label>
            <label class="field">
              <span class="field-label">Who to ask</span>
              <select id="puberty-edit-professional-${esc(question.id)}" name="professional">
                ${PUBERTY_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}"${person.value === question.professional ? ' selected' : ''}>${esc(person.label)}</option>`).join('')}
              </select>
            </label>
            <label class="field">
              <span class="field-label">Context or notes (optional)</span>
              <textarea id="puberty-edit-note-${esc(question.id)}" name="note" maxlength="${PUBERTY_NOTE_MAX}">${esc(question.note)}</textarea>
            </label>
            <p class="field-error" data-puberty-edit-error hidden>Add a question before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="puberty-question-save-${esc(question.id)}" style="margin-top:12px">Save question</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="puberty-question-remove" data-id="${esc(question.id)}" data-focus-key="puberty-question-${esc(question.id)}" aria-label="Delete question">Delete</button>
    </article>`;
  }

  function pubertyQuestionsHTML() {
    const questions = puberty.questions;
    const open = questions.filter((entry) => entry.status === 'open').length;
    return `<section class="card" id="puberty-questions">
        <div class="section-head"><h2>Questions for a professional</h2><span class="pill">${open} open</span></div>
        <p class="lede">Write the questions you want to ask a GP, nurse, pharmacist or counsellor. This notebook stores the question only; it does not answer it, diagnose anything or recommend treatment.</p>
        <p class="field-help">Private to this browser. Entries are included in Export all and removed by Delete all; nothing is sent anywhere.</p>
        <form data-form="puberty-question" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Your question</span>
            <textarea id="puberty-question-text" name="text" maxlength="${PUBERTY_QUESTION_MAX}" placeholder="e.g. What changes are typical at my age?"></textarea>
          </label>
          <label class="field">
            <span class="field-label">Who to ask</span>
            <select id="puberty-question-professional" name="professional">
              ${PUBERTY_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}">${esc(person.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">Context or notes (optional)</span>
            <textarea id="puberty-question-note" name="note" maxlength="${PUBERTY_NOTE_MAX}" placeholder="e.g. I want to understand timing, not ask for treatment."></textarea>
          </label>
          <p class="field-error" id="puberty-question-error" hidden>Add a question before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="puberty-question-add" style="margin-top:16px">Add question</button>
        </form>
        ${questions.length
          ? `<div class="item-list">${questions.map((question) => pubertyQuestionCard(question)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No questions saved yet. Add one above before your next appointment.</p>'}
      </section>`;
  }

  function pubertyToolkitHTML() {
    return `<section id="puberty-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Puberty notebook</p>
        <h2 style="margin-top:8px">Your private education notebook</h2>
        <p class="lede">A glossary, a trusted-resource reading list and a place to keep questions for a professional. It stores your notes; it does not give treatment, prescribe anything or recommend hormones.</p>
        <p class="field-help">Saved in this browser only. No uploads, account, network call or medical record. Edit any starter entry to match your class.</p>
      </section>
      ${pubertyGlossaryHTML()}
      ${pubertyResourcesHTML()}
      ${pubertyQuestionsHTML()}
    </section>`;
  }

  /* ---------- Sustainable habits dashboard ---------- */

  function isHabitDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const day = new Date(`${value}T12:00:00Z`);
    return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
  }

  function habitWeek(date) {
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    return addDaysISO(date, -((weekday + 6) % 7));
  }

  function loadHabitEntries(raw) {
    const days = {};
    const reflections = {};
    for (const [date, entry] of Object.entries(raw?.days || {})) {
      if (isHabitDate(date) && entry && typeof entry === 'object') {
        days[date] = { sleep: entry.sleep === true, sun: entry.sun === true };
      }
    }
    for (const [date, text] of Object.entries(raw?.reflections || {})) {
      if (isHabitDate(date) && habitWeek(date) === date && typeof text === 'string' && text.trim()) {
        reflections[date] = text.slice(0, 1000);
      }
    }
    return { days, reflections };
  }

  function habitHistoryHTML() {
    const dates = Object.keys(state.habits.days).sort().reverse();
    if (!dates.length) return '<p class="field-help">No checklist entries yet.</p>';
    return dates.map((date) => {
      const entry = state.habits.days[date];
      return `<div class="card-soft stack">
        <strong>${esc(date)}</strong>
        <p>Sleep routine: ${entry.sleep ? 'checked' : 'not checked'}<br>Sun protection: ${entry.sun ? 'checked' : 'not checked'}</p>
        <button class="btn btn-secondary" type="button" data-action="habit-edit-day" data-id="${esc(date)}" aria-label="Edit checklist for ${esc(date)}">Edit checklist</button>
      </div>`;
    }).join('');
  }

  function habitJournalHTML() {
    const dates = Object.keys(state.habits.reflections).sort().reverse();
    if (!dates.length) return '<p class="field-help">No reflections yet.</p>';
    return dates.map((date) => `<div class="card-soft stack">
      <strong>Week of ${esc(date)}</strong>
      <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(state.habits.reflections[date])}</p>
      <button class="btn btn-secondary" type="button" data-action="habit-edit-week" data-id="${esc(date)}" aria-label="Edit reflection for ${esc(date)}">Edit reflection</button>
    </div>`).join('');
  }

  function habitDashboardHTML() {
    const today = todayISO();
    const currentWeek = habitWeek(today);
    const day = state.habits.days[today] || {};
    return `<section id="habit-dashboard" class="stack-lg" aria-labelledby="habit-heading">
      <section class="card stack">
        <p class="meta">Anti-Aging toolkit</p>
        <h2 id="habit-heading">Sustainable habits</h2>
        <p class="lede">Keep a record of the habits you choose. This dashboard does not make health predictions.</p>
        <form data-form="habit-day" class="stack">
          <h3>Daily checklist</h3>
          <label for="habit-date">Checklist date</label>
          <input id="habit-date" name="date" type="date" value="${esc(today)}" max="${esc(today)}" required>
          <label><input name="sleep" type="checkbox"${day.sleep ? ' checked' : ''}> Followed my sleep routine</label>
          <label><input name="sun" type="checkbox"${day.sun ? ' checked' : ''}> Used sun protection as planned</label>
          <button class="btn btn-primary" type="submit">Save checklist</button>
        </form>
      </section>
      <section class="card stack">
        <form data-form="habit-week" class="stack">
          <h3>Weekly reflection</h3>
          <label for="habit-week-date">Pick a date in the week</label>
          <input id="habit-week-date" name="date" type="date" value="${esc(currentWeek)}" max="${esc(today)}" required>
          <label for="habit-reflection">What worked? What will you try next?</label>
          <textarea id="habit-reflection" name="reflection" rows="4" maxlength="1000" required>${esc(state.habits.reflections[currentWeek] || '')}</textarea>
          <button class="btn btn-primary" type="submit">Save reflection</button>
        </form>
        <div id="habit-journal" class="stack" aria-live="polite">${habitJournalHTML()}</div>
      </section>
      <section class="card stack">
        <h3>Habit history</h3>
        <div id="habit-history" class="stack" aria-live="polite">${habitHistoryHTML()}</div>
      </section>
    </section>`;
  }

  function selectHabitDate(form, date) {
    if (!isHabitDate(date) || date > todayISO()) return;
    const fields = form.elements;
    if (form.dataset.form === 'habit-day') {
      fields.date.value = date;
      const entry = state.habits.days[date] || {};
      fields.sleep.checked = !!entry.sleep;
      fields.sun.checked = !!entry.sun;
    } else {
      const week = habitWeek(date);
      fields.date.value = week;
      fields.reflection.value = state.habits.reflections[week] || '';
    }
  }

  function saveHabitEntry(form) {
    const date = form.elements.date.value;
    if (!isHabitDate(date) || date > todayISO()) return;
    if (form.dataset.form === 'habit-day') {
      state.habits.days[date] = { sleep: form.elements.sleep.checked, sun: form.elements.sun.checked };
      save();
      $('#habit-history').innerHTML = habitHistoryHTML();
      toast('Checklist saved.');
    } else {
      const text = form.elements.reflection.value.trim().slice(0, 1000);
      if (!text) { toast('Write a reflection before saving.'); return; }
      const week = habitWeek(date);
      state.habits.reflections[week] = text;
      save();
      selectHabitDate(form, week);
      $('#habit-journal').innerHTML = habitJournalHTML();
      toast('Weekly reflection saved.');
    }
  }

  function savePubertyTerm() {
    const termEl = $('#puberty-term-name');
    const definitionEl = $('#puberty-term-definition');
    const error = $('#puberty-term-error');
    const term = termEl ? clampPubertyText(termEl.value, PUBERTY_TERM_MAX).trim() : '';
    const definition = definitionEl ? clampPubertyText(definitionEl.value, PUBERTY_DEFINITION_MAX).trim() : '';
    if (!term || !definition) {
      if (error) error.hidden = false;
      if (!term && termEl) termEl.focus();
      else if (definitionEl) definitionEl.focus();
      return;
    }
    puberty.terms.push({ id: uid('puberty-term'), term, definition });
    savePuberty();
    renderCurrent();
    toast('Glossary term saved.');
  }

  function updatePubertyTerm(form) {
    const term = puberty.terms.find((entry) => entry.id === form.dataset.id);
    if (!term) return;
    const termField = form.elements.namedItem('term');
    const definitionField = form.elements.namedItem('definition');
    const nextTerm = termField ? clampPubertyText(termField.value, PUBERTY_TERM_MAX).trim() : '';
    const nextDefinition = definitionField ? clampPubertyText(definitionField.value, PUBERTY_DEFINITION_MAX).trim() : '';
    const error = form.querySelector('[data-puberty-edit-error]');
    if (!nextTerm || !nextDefinition) {
      if (error) error.hidden = false;
      if (!nextTerm && termField) termField.focus();
      else if (definitionField) definitionField.focus();
      return;
    }
    term.term = nextTerm;
    term.definition = nextDefinition;
    savePuberty();
    renderCurrent();
    toast('Glossary term updated.');
  }

  function removePubertyTerm(id) {
    puberty.terms = puberty.terms.filter((entry) => entry.id !== id);
    savePuberty();
    renderCurrent();
    toast('Glossary term deleted.');
  }

  function savePubertyResource() {
    const titleEl = $('#puberty-resource-title');
    const publisherEl = $('#puberty-resource-publisher');
    const urlEl = $('#puberty-resource-url');
    const noteEl = $('#puberty-resource-note');
    const error = $('#puberty-resource-error');
    const title = titleEl ? clampPubertyText(titleEl.value, PUBERTY_RESOURCE_TITLE_MAX).trim() : '';
    const url = normalizePubertyUrl(urlEl ? urlEl.value : '');
    if (!title || !url) {
      if (error) error.hidden = false;
      if (!title && titleEl) titleEl.focus();
      else if (urlEl) urlEl.focus();
      return;
    }
    puberty.resources.push({
      id: uid('puberty-resource'),
      title,
      publisher: publisherEl ? clampPubertyText(publisherEl.value, PUBERTY_RESOURCE_PUBLISHER_MAX).trim() : '',
      url,
      note: noteEl ? clampPubertyText(noteEl.value, PUBERTY_RESOURCE_NOTE_MAX).trim() : '',
      read: false,
    });
    savePuberty();
    renderCurrent();
    toast('Resource added to the reading list.');
  }

  function togglePubertyResourceRead(input) {
    const resource = puberty.resources.find((entry) => entry.id === input.dataset.id);
    if (!resource) return;
    resource.read = input.checked;
    savePuberty();
    renderCurrent();
    toast(resource.read ? 'Marked as read.' : 'Marked as unread.');
  }

  function removePubertyResource(id) {
    puberty.resources = puberty.resources.filter((entry) => entry.id !== id);
    savePuberty();
    renderCurrent();
    toast('Resource deleted from the reading list.');
  }

  function savePubertyQuestion() {
    const textEl = $('#puberty-question-text');
    const professionalEl = $('#puberty-question-professional');
    const noteEl = $('#puberty-question-note');
    const error = $('#puberty-question-error');
    const text = textEl ? clampPubertyText(textEl.value, PUBERTY_QUESTION_MAX).trim() : '';
    if (!text) {
      if (error) error.hidden = false;
      if (textEl) textEl.focus();
      return;
    }
    puberty.questions.push({
      id: uid('puberty-question'),
      text,
      professional: professionalEl && PUBERTY_PROFESSIONALS.some((p) => p.value === professionalEl.value) ? professionalEl.value : 'gp',
      note: noteEl ? clampPubertyText(noteEl.value, PUBERTY_NOTE_MAX).trim() : '',
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    savePuberty();
    renderCurrent();
    toast('Question saved in this browser.');
  }

  function updatePubertyQuestion(form) {
    const question = puberty.questions.find((entry) => entry.id === form.dataset.id);
    if (!question) return;
    const textField = form.elements.namedItem('text');
    const professionalField = form.elements.namedItem('professional');
    const noteField = form.elements.namedItem('note');
    const text = textField ? clampPubertyText(textField.value, PUBERTY_QUESTION_MAX).trim() : '';
    const error = form.querySelector('[data-puberty-edit-error]');
    if (!text) {
      if (error) error.hidden = false;
      if (textField) textField.focus();
      return;
    }
    question.text = text;
    question.professional = professionalField && PUBERTY_PROFESSIONALS.some((p) => p.value === professionalField.value) ? professionalField.value : 'gp';
    question.note = noteField ? clampPubertyText(noteField.value, PUBERTY_NOTE_MAX).trim() : '';
    savePuberty();
    renderCurrent();
    toast('Question updated.');
  }

  function setPubertyQuestionStatus(select) {
    const question = puberty.questions.find((entry) => entry.id === select.dataset.id);
    if (!question) return;
    question.status = PUBERTY_QUESTION_STATUSES.some((status) => status.value === select.value) ? select.value : 'open';
    savePuberty();
    renderCurrent();
    toast('Question status saved.');
  }

  function removePubertyQuestion(id) {
    puberty.questions = puberty.questions.filter((entry) => entry.id !== id);
    savePuberty();
    renderCurrent();
    toast('Question deleted.');
  }

  /* ---------- Pharmacology reference organizer ---------- */

  function clampPharmacologyText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function pharmacologyScopeIssue(text) {
    const value = String(text == null ? '' : text);
    return PHARMACOLOGY_SCOPE_PATTERNS.some((pattern) => pattern.test(value));
  }

  function defaultPharmacology() {
    return {
      version: 1,
      notes: [],
      terms: PHARMACOLOGY_STARTER_TERMS.map((term) => ({ ...term })),
      questions: [],
    };
  }

  function normalizePharmacologyNotes(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `pharmacology-note-${index}`),
        title: clampPharmacologyText(entry.title, PHARMACOLOGY_NOTE_TITLE_MAX).trim(),
        body: clampPharmacologyText(entry.body, PHARMACOLOGY_NOTE_BODY_MAX).trim(),
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
      }))
      .filter((entry) => entry.title && entry.body && !pharmacologyScopeIssue(`${entry.title} ${entry.body}`));
  }

  function normalizePharmacologyTerms(raw) {
    if (!Array.isArray(raw)) return defaultPharmacology().terms;
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `pharmacology-term-${index}`),
        term: clampPharmacologyText(entry.term, PHARMACOLOGY_TERM_MAX).trim(),
        definition: clampPharmacologyText(entry.definition, PHARMACOLOGY_DEFINITION_MAX).trim(),
      }))
      .filter((entry) => entry.term && entry.definition && !pharmacologyScopeIssue(`${entry.term} ${entry.definition}`));
  }

  function normalizePharmacologyQuestions(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `pharmacology-question-${index}`),
        text: clampPharmacologyText(entry.text, PHARMACOLOGY_QUESTION_MAX).trim(),
        professional: PHARMACOLOGY_PROFESSIONALS.some((person) => person.value === entry.professional) ? entry.professional : 'gp',
        note: clampPharmacologyText(entry.note, PHARMACOLOGY_QUESTION_NOTE_MAX).trim(),
        status: PHARMACOLOGY_QUESTION_STATUSES.some((status) => status.value === entry.status) ? entry.status : 'open',
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
      }))
      .filter((entry) => entry.text && !pharmacologyScopeIssue(`${entry.text} ${entry.note}`));
  }

  function loadPharmacology() {
    const base = defaultPharmacology();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(PHARMACOLOGY_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        notes: normalizePharmacologyNotes(parsed.notes),
        terms: normalizePharmacologyTerms(parsed.terms),
        questions: normalizePharmacologyQuestions(parsed.questions),
      };
    } catch (e) { return base; }
  }

  function pharmacologyProfessionalLabel(value) {
    return (PHARMACOLOGY_PROFESSIONALS.find((person) => person.value === value) || {}).label || 'GP or doctor';
  }

  function pharmacologyStatusLabel(value) {
    return (PHARMACOLOGY_QUESTION_STATUSES.find((status) => status.value === value) || {}).label || 'Open';
  }

  function pharmacologyStatusLine() {
    const notes = pharmacology.notes.length;
    const terms = pharmacology.terms.length;
    const open = pharmacology.questions.filter((entry) => entry.status === 'open').length;
    const sources = PHARMACOLOGY_STARTER_SOURCES.length;
    return `${notes} class note${notes === 1 ? '' : 's'} · ${terms} glossary term${terms === 1 ? '' : 's'} · ${open} open question${open === 1 ? '' : 's'} · ${sources} source link${sources === 1 ? '' : 's'}.`;
  }

  function pharmacologyError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function pharmacologyNoteCard(note) {
    return `<article class="item pharmacology-note" data-note-id="${esc(note.id)}">
      <div class="item-body">
        <p class="item-date">${note.updatedAt ? 'Edited class note' : 'Class note'}</p>
        <p class="item-text"><strong>${esc(note.title)}</strong></p>
        <p class="item-text" style="white-space:pre-wrap">${esc(note.body)}</p>
        <details class="skincare-product-edit">
          <summary>Edit note</summary>
          <form data-form="pharmacology-note-edit" data-id="${esc(note.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Note title</span>
              <input id="pharmacology-edit-title-${esc(note.id)}" name="title" type="text" maxlength="${PHARMACOLOGY_NOTE_TITLE_MAX}" value="${esc(note.title)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Class note</span>
              <textarea id="pharmacology-edit-body-${esc(note.id)}" name="body" maxlength="${PHARMACOLOGY_NOTE_BODY_MAX}">${esc(note.body)}</textarea>
            </label>
            <p class="field-error" data-pharmacology-edit-error hidden>Add a title and a note.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="pharmacology-note-save-${esc(note.id)}" style="margin-top:12px">Save changes</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="pharmacology-note-remove" data-id="${esc(note.id)}" data-focus-key="pharmacology-note-${esc(note.id)}" aria-label="Delete class note ${esc(note.title)}">Delete</button>
    </article>`;
  }

  function pharmacologyNotesHTML() {
    const notes = pharmacology.notes.slice().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
    return `<section class="card" id="pharmacology-notes">
        <div class="section-head"><h2>Class notes library</h2><span class="pill">${notes.length} saved</span></div>
        <p class="lede">Build a library from your own classes. A title and the ideas you want to revisit are enough.</p>
        <p class="field-help">Study notes only. Do not enter doses, schedules, prescriptions, stacks or personal health details.</p>
        <form data-form="pharmacology-note" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Note title</span>
            <input id="pharm-note-title" name="title" type="text" maxlength="${PHARMACOLOGY_NOTE_TITLE_MAX}" placeholder="e.g. Pharmacokinetics overview" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Class note</span>
            <textarea id="pharm-note-body" name="body" maxlength="${PHARMACOLOGY_NOTE_BODY_MAX}" placeholder="Write the idea in your own words. No doses, prescriptions or personal health details."></textarea>
          </label>
          <p class="field-error" id="pharm-note-error" hidden>Add a title and a note.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="pharmacology-note-add" style="margin-top:16px">Save class note</button>
        </form>
        ${notes.length
          ? `<div class="item-list">${notes.map((note) => pharmacologyNoteCard(note)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No class notes yet. Add one above after a lesson.</p>'}
      </section>`;
  }

  function pharmacologyTermCard(term) {
    return `<article class="item pharmacology-term" data-term-id="${esc(term.id)}">
      <div class="item-body">
        <p class="item-text"><strong>${esc(term.term)}</strong></p>
        <p class="item-text">${esc(term.definition)}</p>
        <details class="skincare-product-edit">
          <summary>Edit term</summary>
          <form data-form="pharmacology-term-edit" data-id="${esc(term.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Term</span>
              <input id="pharmacology-edit-term-${esc(term.id)}" name="term" type="text" maxlength="${PHARMACOLOGY_TERM_MAX}" value="${esc(term.term)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Definition</span>
              <textarea id="pharmacology-edit-definition-${esc(term.id)}" name="definition" maxlength="${PHARMACOLOGY_DEFINITION_MAX}">${esc(term.definition)}</textarea>
            </label>
            <p class="field-error" data-pharmacology-edit-error hidden>Add both a term and a definition.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="pharmacology-term-save-${esc(term.id)}" style="margin-top:12px">Save term</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="pharmacology-term-remove" data-id="${esc(term.id)}" data-focus-key="pharmacology-term-${esc(term.id)}" aria-label="Delete glossary term ${esc(term.term)}">Delete</button>
    </article>`;
  }

  function pharmacologyGlossaryHTML() {
    const terms = pharmacology.terms;
    return `<section class="card" id="pharmacology-glossary">
        <div class="section-head"><h2>Glossary</h2><span class="pill">${terms.length} term${terms.length === 1 ? '' : 's'}</span></div>
        <p class="lede">Starter terms in plain language. Edit them to match your class; these are study definitions, not medical advice or a class transcript.</p>
        <form data-form="pharmacology-term" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Term</span>
            <input id="pharm-term-name" name="term" type="text" maxlength="${PHARMACOLOGY_TERM_MAX}" placeholder="e.g. Bioavailability" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Plain-language definition</span>
            <textarea id="pharm-term-definition" name="definition" maxlength="${PHARMACOLOGY_DEFINITION_MAX}" placeholder="Explain the term in your own words; no doses or treatment advice."></textarea>
          </label>
          <p class="field-error" id="pharm-term-error" hidden>Add both a term and a definition.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="pharmacology-term-add" style="margin-top:16px">Add glossary term</button>
        </form>
        ${terms.length
          ? `<div class="item-list">${terms.map((term) => pharmacologyTermCard(term)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No glossary terms saved. Add your first term above.</p>'}
      </section>`;
  }

  function pharmacologySourcesHTML() {
    return `<section class="card" id="pharmacology-sources">
        <div class="section-head"><h2>Starting source links</h2><span class="pill">${PHARMACOLOGY_STARTER_SOURCES.length} links</span></div>
        <p class="lede">Public-health and medicines information from reputable publishers. Each link opens on the publisher's site in a new tab; this app loads nothing from it and adds no trackers.</p>
        <div class="item-list">
          ${PHARMACOLOGY_STARTER_SOURCES.map((source) => `<article class="item pharmacology-source" data-source-id="${esc(source.id)}">
            <div class="item-body">
              <p class="item-date">${esc(source.publisher)}</p>
              <p class="item-text"><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a></p>
              <p class="item-text">${esc(source.note)}</p>
            </div>
          </article>`).join('')}
        </div>
      </section>`;
  }

  function pharmacologyQuestionCard(question) {
    const pillClass = question.status === 'answered' ? ' pill-ok' : (question.status === 'asked' ? ' pill-warn' : '');
    return `<article class="item pharmacology-question" data-question-id="${esc(question.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-date">${esc(pharmacologyProfessionalLabel(question.professional))}</p><span class="pill${pillClass}">${esc(pharmacologyStatusLabel(question.status))}</span></div>
        <p class="item-text"><strong>${esc(question.text)}</strong></p>
        ${question.note ? `<p class="item-text">${esc(question.note)}</p>` : ''}
        <label class="field" style="margin-top:12px">
          <span class="field-label">Status</span>
          <select data-pharmacology-question-status data-id="${esc(question.id)}">
            ${PHARMACOLOGY_QUESTION_STATUSES.map((status) => `<option value="${esc(status.value)}"${status.value === question.status ? ' selected' : ''}>${esc(status.label)}</option>`).join('')}
          </select>
        </label>
        <details class="skincare-product-edit">
          <summary>Edit question</summary>
          <form data-form="pharmacology-question-edit" data-id="${esc(question.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Question</span>
              <textarea id="pharmacology-edit-question-${esc(question.id)}" name="text" maxlength="${PHARMACOLOGY_QUESTION_MAX}">${esc(question.text)}</textarea>
            </label>
            <label class="field">
              <span class="field-label">Who to ask</span>
              <select id="pharmacology-edit-professional-${esc(question.id)}" name="professional">
                ${PHARMACOLOGY_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}"${person.value === question.professional ? ' selected' : ''}>${esc(person.label)}</option>`).join('')}
              </select>
            </label>
            <label class="field">
              <span class="field-label">General context (optional)</span>
              <textarea id="pharmacology-edit-note-${esc(question.id)}" name="note" maxlength="${PHARMACOLOGY_QUESTION_NOTE_MAX}">${esc(question.note)}</textarea>
            </label>
            <p class="field-error" data-pharmacology-edit-error hidden>Add a question before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="pharmacology-question-save-${esc(question.id)}" style="margin-top:12px">Save question</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="pharmacology-question-remove" data-id="${esc(question.id)}" data-focus-key="pharmacology-question-${esc(question.id)}" aria-label="Delete question">Delete</button>
    </article>`;
  }

  function pharmacologyQuestionsHTML() {
    const questions = pharmacology.questions;
    const open = questions.filter((entry) => entry.status === 'open').length;
    return `<section class="card" id="pharmacology-questions">
        <div class="section-head"><h2>Questions for a clinician</h2><span class="pill">${open} open</span></div>
        <p class="lede">Keep general questions to ask a GP, pharmacist or nurse. This organizer stores the question only; it does not answer it, diagnose anything or recommend treatment.</p>
        <p class="field-help">General questions only. Do not enter personal health details, doses, prescriptions or a treatment plan.</p>
        <form data-form="pharmacology-question" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Your question</span>
            <textarea id="pharm-question-text" name="text" maxlength="${PHARMACOLOGY_QUESTION_MAX}" placeholder="e.g. How are medicines reviewed before they are made available?"></textarea>
          </label>
          <label class="field">
            <span class="field-label">Who to ask</span>
            <select id="pharm-question-professional" name="professional">
              ${PHARMACOLOGY_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}">${esc(person.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">General context (optional)</span>
            <textarea id="pharm-question-note" name="note" maxlength="${PHARMACOLOGY_QUESTION_NOTE_MAX}" placeholder="e.g. I want to understand the general process, not ask about treatment."></textarea>
          </label>
          <p class="field-error" id="pharm-question-error" hidden>Add a question before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="pharmacology-question-add" style="margin-top:16px">Add question</button>
        </form>
        ${questions.length
          ? `<div class="item-list">${questions.map((question) => pharmacologyQuestionCard(question)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No questions saved yet. Add one above before your next appointment.</p>'}
      </section>`;
  }

  function pharmacologyToolkitHTML() {
    return `<section id="pharmacology-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Pharmacology</p>
        <h2 style="margin-top:8px">Pharmacology reference organizer</h2>
        <p class="lede">A class-notes library, a plain-language glossary with starting source links, and general questions for a clinician. It is a study organizer, not medical advice: it does not prescribe or recommend treatment, and does not record doses, schedules, prescriptions, stacks or private clinical data.</p>
        <p class="field-help">Saved in this browser only. No account, network call, AI service or external page is loaded. Source links open on the publisher's site in a new tab.</p>
        ${isUnder18() ? '<p class="fineprint">Under-18 mode: general study reference only. Ask a trusted adult, teacher or clinician about anything that concerns you; this organizer does not give treatment advice.</p>' : ''}
      </section>
      ${pharmacologyNotesHTML()}
      ${pharmacologyGlossaryHTML()}
      ${pharmacologySourcesHTML()}
      ${pharmacologyQuestionsHTML()}
    </section>`;
  }

  function savePharmacologyNote() {
    const titleEl = $('#pharm-note-title');
    const bodyEl = $('#pharm-note-body');
    const error = $('#pharm-note-error');
    const title = titleEl ? clampPharmacologyText(titleEl.value, PHARMACOLOGY_NOTE_TITLE_MAX).trim() : '';
    const body = bodyEl ? clampPharmacologyText(bodyEl.value, PHARMACOLOGY_NOTE_BODY_MAX).trim() : '';
    if (!title || !body) {
      pharmacologyError(error, 'Add a title and a note.');
      if (!title && titleEl) titleEl.focus();
      else if (bodyEl) bodyEl.focus();
      return;
    }
    if (pharmacologyScopeIssue(`${title} ${body}`)) {
      pharmacologyError(error, PHARMACOLOGY_SCOPE_MESSAGE);
      if (bodyEl) bodyEl.focus();
      return;
    }
    pharmacology.notes.push({
      id: uid('pharmacology-note'),
      title,
      body,
      createdAt: new Date().toISOString(),
      updatedAt: '',
    });
    savePharmacology();
    renderCurrent();
    toast('Class note saved in this browser.');
  }

  function updatePharmacologyNote(form) {
    const note = pharmacology.notes.find((entry) => entry.id === form.dataset.id);
    if (!note) return;
    const titleField = form.elements.namedItem('title');
    const bodyField = form.elements.namedItem('body');
    const title = titleField ? clampPharmacologyText(titleField.value, PHARMACOLOGY_NOTE_TITLE_MAX).trim() : '';
    const body = bodyField ? clampPharmacologyText(bodyField.value, PHARMACOLOGY_NOTE_BODY_MAX).trim() : '';
    const error = form.querySelector('[data-pharmacology-edit-error]');
    if (!title || !body) {
      pharmacologyError(error, 'Add a title and a note.');
      if (!title && titleField) titleField.focus();
      else if (bodyField) bodyField.focus();
      return;
    }
    if (pharmacologyScopeIssue(`${title} ${body}`)) {
      pharmacologyError(error, PHARMACOLOGY_SCOPE_MESSAGE);
      if (bodyField) bodyField.focus();
      return;
    }
    note.title = title;
    note.body = body;
    note.updatedAt = new Date().toISOString();
    savePharmacology();
    renderCurrent();
    toast('Class note updated.');
  }

  function removePharmacologyNote(id) {
    pharmacology.notes = pharmacology.notes.filter((entry) => entry.id !== id);
    savePharmacology();
    renderCurrent();
    toast('Class note deleted.');
  }

  function savePharmacologyTerm() {
    const termEl = $('#pharm-term-name');
    const definitionEl = $('#pharm-term-definition');
    const error = $('#pharm-term-error');
    const term = termEl ? clampPharmacologyText(termEl.value, PHARMACOLOGY_TERM_MAX).trim() : '';
    const definition = definitionEl ? clampPharmacologyText(definitionEl.value, PHARMACOLOGY_DEFINITION_MAX).trim() : '';
    if (!term || !definition) {
      pharmacologyError(error, 'Add both a term and a definition.');
      if (!term && termEl) termEl.focus();
      else if (definitionEl) definitionEl.focus();
      return;
    }
    if (pharmacologyScopeIssue(`${term} ${definition}`)) {
      pharmacologyError(error, PHARMACOLOGY_SCOPE_MESSAGE);
      if (definitionEl) definitionEl.focus();
      return;
    }
    pharmacology.terms.push({ id: uid('pharmacology-term'), term, definition });
    savePharmacology();
    renderCurrent();
    toast('Glossary term saved.');
  }

  function updatePharmacologyTerm(form) {
    const term = pharmacology.terms.find((entry) => entry.id === form.dataset.id);
    if (!term) return;
    const termField = form.elements.namedItem('term');
    const definitionField = form.elements.namedItem('definition');
    const nextTerm = termField ? clampPharmacologyText(termField.value, PHARMACOLOGY_TERM_MAX).trim() : '';
    const nextDefinition = definitionField ? clampPharmacologyText(definitionField.value, PHARMACOLOGY_DEFINITION_MAX).trim() : '';
    const error = form.querySelector('[data-pharmacology-edit-error]');
    if (!nextTerm || !nextDefinition) {
      pharmacologyError(error, 'Add both a term and a definition.');
      if (!nextTerm && termField) termField.focus();
      else if (definitionField) definitionField.focus();
      return;
    }
    if (pharmacologyScopeIssue(`${nextTerm} ${nextDefinition}`)) {
      pharmacologyError(error, PHARMACOLOGY_SCOPE_MESSAGE);
      if (definitionField) definitionField.focus();
      return;
    }
    term.term = nextTerm;
    term.definition = nextDefinition;
    savePharmacology();
    renderCurrent();
    toast('Glossary term updated.');
  }

  function removePharmacologyTerm(id) {
    pharmacology.terms = pharmacology.terms.filter((entry) => entry.id !== id);
    savePharmacology();
    renderCurrent();
    toast('Glossary term deleted.');
  }

  function savePharmacologyQuestion() {
    const textEl = $('#pharm-question-text');
    const professionalEl = $('#pharm-question-professional');
    const noteEl = $('#pharm-question-note');
    const error = $('#pharm-question-error');
    const text = textEl ? clampPharmacologyText(textEl.value, PHARMACOLOGY_QUESTION_MAX).trim() : '';
    const note = noteEl ? clampPharmacologyText(noteEl.value, PHARMACOLOGY_QUESTION_NOTE_MAX).trim() : '';
    if (!text) {
      pharmacologyError(error, 'Add a question before saving.');
      if (textEl) textEl.focus();
      return;
    }
    if (pharmacologyScopeIssue(`${text} ${note}`)) {
      pharmacologyError(error, PHARMACOLOGY_SCOPE_MESSAGE);
      if (textEl) textEl.focus();
      return;
    }
    pharmacology.questions.push({
      id: uid('pharmacology-question'),
      text,
      professional: professionalEl && PHARMACOLOGY_PROFESSIONALS.some((person) => person.value === professionalEl.value) ? professionalEl.value : 'gp',
      note,
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    savePharmacology();
    renderCurrent();
    toast('Question saved in this browser.');
  }

  function updatePharmacologyQuestion(form) {
    const question = pharmacology.questions.find((entry) => entry.id === form.dataset.id);
    if (!question) return;
    const textField = form.elements.namedItem('text');
    const professionalField = form.elements.namedItem('professional');
    const noteField = form.elements.namedItem('note');
    const text = textField ? clampPharmacologyText(textField.value, PHARMACOLOGY_QUESTION_MAX).trim() : '';
    const note = noteField ? clampPharmacologyText(noteField.value, PHARMACOLOGY_QUESTION_NOTE_MAX).trim() : '';
    const error = form.querySelector('[data-pharmacology-edit-error]');
    if (!text) {
      pharmacologyError(error, 'Add a question before saving.');
      if (textField) textField.focus();
      return;
    }
    if (pharmacologyScopeIssue(`${text} ${note}`)) {
      pharmacologyError(error, PHARMACOLOGY_SCOPE_MESSAGE);
      if (textField) textField.focus();
      return;
    }
    question.text = text;
    question.professional = professionalField && PHARMACOLOGY_PROFESSIONALS.some((person) => person.value === professionalField.value) ? professionalField.value : 'gp';
    question.note = note;
    savePharmacology();
    renderCurrent();
    toast('Question updated.');
  }

  function setPharmacologyQuestionStatus(select) {
    const question = pharmacology.questions.find((entry) => entry.id === select.dataset.id);
    if (!question) return;
    question.status = PHARMACOLOGY_QUESTION_STATUSES.some((status) => status.value === select.value) ? select.value : 'open';
    savePharmacology();
    renderCurrent();
    toast('Question status saved.');
  }

  function removePharmacologyQuestion(id) {
    pharmacology.questions = pharmacology.questions.filter((entry) => entry.id !== id);
    savePharmacology();
    renderCurrent();
    toast('Question deleted.');
  }

  /* ---------- Endocrinology study toolkit ---------- */

  function clampEndocrinologyText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function endocrinologyScopeIssue(text) {
    const value = String(text == null ? '' : text);
    return ENDOCRINOLOGY_SCOPE_PATTERNS.some((pattern) => pattern.test(value));
  }

  function defaultEndocrinology() {
    return {
      version: 1,
      terms: ENDOCRINOLOGY_STARTER_TERMS.map((term) => ({ ...term })),
      questions: [],
    };
  }

  function normalizeEndocrinologyTerms(raw) {
    if (!Array.isArray(raw)) return defaultEndocrinology().terms;
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `endocrinology-term-${index}`),
        term: clampEndocrinologyText(entry.term, ENDOCRINOLOGY_TERM_MAX).trim(),
        definition: clampEndocrinologyText(entry.definition, ENDOCRINOLOGY_DEFINITION_MAX).trim(),
      }))
      .filter((entry) => entry.term && entry.definition && !endocrinologyScopeIssue(`${entry.term} ${entry.definition}`));
  }

  function normalizeEndocrinologyQuestions(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `endocrinology-question-${index}`),
        text: clampEndocrinologyText(entry.text, ENDOCRINOLOGY_QUESTION_MAX).trim(),
        professional: ENDOCRINOLOGY_PROFESSIONALS.some((person) => person.value === entry.professional) ? entry.professional : 'gp',
        note: clampEndocrinologyText(entry.note, ENDOCRINOLOGY_QUESTION_NOTE_MAX).trim(),
        status: ENDOCRINOLOGY_QUESTION_STATUSES.some((status) => status.value === entry.status) ? entry.status : 'open',
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
      }))
      .filter((entry) => entry.text && !endocrinologyScopeIssue(`${entry.text} ${entry.note}`));
  }

  function loadEndocrinology() {
    const base = defaultEndocrinology();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(ENDOCRINOLOGY_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        terms: normalizeEndocrinologyTerms(parsed.terms),
        questions: normalizeEndocrinologyQuestions(parsed.questions),
      };
    } catch (e) { return base; }
  }

  function endocrinologyProfessionalLabel(value) {
    return (ENDOCRINOLOGY_PROFESSIONALS.find((person) => person.value === value) || {}).label || 'GP or doctor';
  }

  function endocrinologyStatusLabel(value) {
    return (ENDOCRINOLOGY_QUESTION_STATUSES.find((status) => status.value === value) || {}).label || 'Open';
  }

  function endocrinologyStatusLine() {
    const terms = endocrinology.terms.length;
    const cards = ENDOCRINOLOGY_STARTER_CARDS.length;
    const open = endocrinology.questions.filter((entry) => entry.status === 'open').length;
    const sources = ENDOCRINOLOGY_STARTER_SOURCES.length;
    return `${terms} glossary term${terms === 1 ? '' : 's'} · ${cards} concept flashcard${cards === 1 ? '' : 's'} · ${open} open question${open === 1 ? '' : 's'} · ${sources} source link${sources === 1 ? '' : 's'}.`;
  }

  function endocrinologyError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function endocrinologySourceById(id) {
    return ENDOCRINOLOGY_STARTER_SOURCES.find((source) => source.id === id) || ENDOCRINOLOGY_STARTER_SOURCES[0];
  }

  function endocrinologySearchMatches(term, query) {
    if (!query) return true;
    return `${term.term} ${term.definition}`.toLowerCase().includes(query);
  }

  function endocrinologyTermCard(term, query) {
    const searchText = `${term.term} ${term.definition}`.toLowerCase();
    return `<article class="item endocrinology-term" data-term-id="${esc(term.id)}" data-endo-term data-search="${esc(searchText)}"${endocrinologySearchMatches(term, query) ? '' : ' hidden'}>
      <div class="item-body">
        <p class="item-text"><strong>${esc(term.term)}</strong></p>
        <p class="item-text">${esc(term.definition)}</p>
        <details class="skincare-product-edit">
          <summary>Edit term</summary>
          <form data-form="endocrinology-term-edit" data-id="${esc(term.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Term</span>
              <input id="endocrinology-edit-term-${esc(term.id)}" name="term" type="text" maxlength="${ENDOCRINOLOGY_TERM_MAX}" value="${esc(term.term)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Definition</span>
              <textarea id="endocrinology-edit-definition-${esc(term.id)}" name="definition" maxlength="${ENDOCRINOLOGY_DEFINITION_MAX}">${esc(term.definition)}</textarea>
            </label>
            <p class="field-error" data-endocrinology-edit-error hidden>Add both a term and a definition.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="endocrinology-term-save-${esc(term.id)}" style="margin-top:12px">Save term</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="endocrinology-term-remove" data-id="${esc(term.id)}" data-focus-key="endocrinology-term-${esc(term.id)}" aria-label="Delete glossary term ${esc(term.term)}">Delete</button>
    </article>`;
  }

  function endocrinologyGlossaryHTML() {
    const terms = endocrinology.terms;
    const query = endoTermQuery.trim().toLowerCase();
    const shown = terms.filter((term) => endocrinologySearchMatches(term, query)).length;
    return `<section class="card" id="endocrinology-glossary">
        <div class="section-head"><h2>Searchable glossary</h2><span class="pill" id="endo-term-count">${query ? `${shown} of ${terms.length}` : `${terms.length} terms`}</span></div>
        <p class="lede">General physiology terms in plain language. Edit them to match your class; these are study definitions, not medical advice, a diagnosis or a test interpretation.</p>
        <label class="field" style="margin-top:16px">
          <span class="field-label">Search terms</span>
          <input id="endo-term-search" name="endo-term-search" type="search" maxlength="120" placeholder="e.g. feedback, receptor" autocomplete="off" value="${esc(endoTermQuery)}">
        </label>
        <p class="field-help" id="endo-term-search-status" aria-live="polite">${query ? `Showing ${shown} of ${terms.length} matching terms.` : `Showing all ${terms.length} terms.`}</p>
        <form data-form="endocrinology-term" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Term</span>
            <input id="endo-term-name" name="term" type="text" maxlength="${ENDOCRINOLOGY_TERM_MAX}" placeholder="e.g. Negative feedback" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Plain-language definition</span>
            <textarea id="endo-term-definition" name="definition" maxlength="${ENDOCRINOLOGY_DEFINITION_MAX}" placeholder="Explain the term in your own words; no doses, diagnosis or treatment advice."></textarea>
          </label>
          <p class="field-error" id="endo-term-error" hidden>Add both a term and a definition.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="endocrinology-term-add" style="margin-top:16px">Add glossary term</button>
        </form>
        ${terms.length
          ? `<div class="item-list">${terms.map((term) => endocrinologyTermCard(term, query)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No glossary terms saved. Add your first term above.</p>'}
        <p class="field-help" id="endo-search-empty"${query && shown === 0 ? '' : ' hidden'}>No glossary terms match that search.</p>
      </section>`;
  }

  function endocrinologySourcesHTML() {
    return `<section class="card" id="endocrinology-sources">
        <div class="section-head"><h2>Starting source links</h2><span class="pill">${ENDOCRINOLOGY_STARTER_SOURCES.length} links</span></div>
        <p class="lede">Reputable physiology and public-health publishers. Each link opens on the publisher's site in a new tab; this app loads nothing from it and adds no trackers.</p>
        <div class="item-list">
          ${ENDOCRINOLOGY_STARTER_SOURCES.map((source) => `<article class="item endocrinology-source" data-source-id="${esc(source.id)}">
            <div class="item-body">
              <p class="item-date">${esc(source.publisher)}</p>
              <p class="item-text"><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)}</a></p>
              <p class="item-text">${esc(source.note)}</p>
            </div>
          </article>`).join('')}
        </div>
      </section>`;
  }

  function endocrinologyFlashcardsHTML() {
    const cards = ENDOCRINOLOGY_STARTER_CARDS;
    const index = Math.min(Math.max(0, endoFlashIndex), cards.length - 1);
    const card = cards[index];
    const source = endocrinologySourceById(card.source);
    return `<section class="card" id="endocrinology-flashcards">
        <div class="section-head"><h2>Concept flashcards</h2><span class="pill">Card ${index + 1} of ${cards.length}</span></div>
        <p class="lede">Read the prompt, answer it from memory, then reveal the source-backed concept. Moving between cards hides the answer again. There is no score.</p>
        <article class="card-soft endocrinology-card" data-card-id="${esc(card.id)}" style="margin-top:16px">
          <p class="meta">Concept card</p>
          <p class="item-text" id="endo-card-prompt" style="margin-top:8px"><strong>${esc(card.prompt)}</strong></p>
          ${endoFlashRevealed ? `<div id="endo-card-answer" style="margin-top:12px">
            <p class="item-text">${esc(card.answer)}</p>
            <p class="item-date" style="margin-top:8px">Source: <a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.publisher)} — ${esc(source.title)}</a></p>
          </div>` : ''}
        </article>
        <div class="btn-row" style="margin-top:12px">
          <button class="btn btn-primary" type="button" data-action="endo-card-reveal" data-focus-key="endo-card-reveal" aria-expanded="${endoFlashRevealed}">${endoFlashRevealed ? 'Hide answer' : 'Reveal answer'}</button>
        </div>
        <div class="btn-row" style="margin-top:12px">
          <button class="btn btn-secondary btn-sm" type="button" data-action="endo-card-prev" data-focus-key="endo-card-prev"${index === 0 ? ' disabled' : ''}>Previous card</button>
          <button class="btn btn-secondary btn-sm" type="button" data-action="endo-card-next" data-focus-key="endo-card-next"${index === cards.length - 1 ? ' disabled' : ''}>Next card</button>
        </div>
      </section>`;
  }

  function endocrinologyQuestionCard(question) {
    const pillClass = question.status === 'answered' ? ' pill-ok' : (question.status === 'asked' ? ' pill-warn' : '');
    return `<article class="item endocrinology-question" data-question-id="${esc(question.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-date">${esc(endocrinologyProfessionalLabel(question.professional))}</p><span class="pill${pillClass}">${esc(endocrinologyStatusLabel(question.status))}</span></div>
        <p class="item-text"><strong>${esc(question.text)}</strong></p>
        ${question.note ? `<p class="item-text">${esc(question.note)}</p>` : ''}
        <label class="field" style="margin-top:12px">
          <span class="field-label">Status</span>
          <select data-endocrinology-question-status data-id="${esc(question.id)}">
            ${ENDOCRINOLOGY_QUESTION_STATUSES.map((status) => `<option value="${esc(status.value)}"${status.value === question.status ? ' selected' : ''}>${esc(status.label)}</option>`).join('')}
          </select>
        </label>
        <details class="skincare-product-edit">
          <summary>Edit question</summary>
          <form data-form="endocrinology-question-edit" data-id="${esc(question.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Question</span>
              <textarea id="endocrinology-edit-question-${esc(question.id)}" name="text" maxlength="${ENDOCRINOLOGY_QUESTION_MAX}">${esc(question.text)}</textarea>
            </label>
            <label class="field">
              <span class="field-label">Who to ask</span>
              <select id="endocrinology-edit-professional-${esc(question.id)}" name="professional">
                ${ENDOCRINOLOGY_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}"${person.value === question.professional ? ' selected' : ''}>${esc(person.label)}</option>`).join('')}
              </select>
            </label>
            <label class="field">
              <span class="field-label">General context (optional)</span>
              <textarea id="endocrinology-edit-note-${esc(question.id)}" name="note" maxlength="${ENDOCRINOLOGY_QUESTION_NOTE_MAX}">${esc(question.note)}</textarea>
            </label>
            <p class="field-error" data-endocrinology-edit-error hidden>Add a question before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="endocrinology-question-save-${esc(question.id)}" style="margin-top:12px">Save question</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="endocrinology-question-remove" data-id="${esc(question.id)}" data-focus-key="endocrinology-question-${esc(question.id)}" aria-label="Delete question">Delete</button>
    </article>`;
  }

  function endocrinologyQuestionsHTML() {
    const questions = endocrinology.questions;
    const open = questions.filter((entry) => entry.status === 'open').length;
    return `<section class="card" id="endocrinology-questions">
        <div class="section-head"><h2>Questions for a qualified clinician</h2><span class="pill">${open} open</span></div>
        <p class="lede">Keep general educational questions to ask a GP, pharmacist, nurse or specialist clinician. This notebook stores the question only; it does not answer it, diagnose anything, interpret test results or recommend treatment.</p>
        <p class="field-help">General questions only. Do not enter personal health details, doses, test results, a diagnosis or a treatment plan.</p>
        <form data-form="endocrinology-question" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Your question</span>
            <textarea id="endo-question-text" name="text" maxlength="${ENDOCRINOLOGY_QUESTION_MAX}" placeholder="e.g. How do negative and positive feedback differ in general?"></textarea>
          </label>
          <label class="field">
            <span class="field-label">Who to ask</span>
            <select id="endo-question-professional" name="professional">
              ${ENDOCRINOLOGY_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}">${esc(person.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">General context (optional)</span>
            <textarea id="endo-question-note" name="note" maxlength="${ENDOCRINOLOGY_QUESTION_NOTE_MAX}" placeholder="e.g. I want to understand the general physiology, not ask about treatment."></textarea>
          </label>
          <p class="field-error" id="endo-question-error" hidden>Add a question before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="endocrinology-question-add" style="margin-top:16px">Add question</button>
        </form>
        ${questions.length
          ? `<div class="item-list">${questions.map((question) => endocrinologyQuestionCard(question)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No questions saved yet. Add one above before your next appointment.</p>'}
      </section>`;
  }

  function endocrinologyToolkitHTML() {
    return `<section id="endocrinology-toolkit" class="stack-lg">
      <section class="card">
        <p class="meta">Endocrinology</p>
        <h2 style="margin-top:8px">Endocrinology study toolkit</h2>
        <p class="lede">A searchable glossary of general physiology, a sourced concept-flashcard deck and general educational questions to ask a qualified clinician. It is a study organizer, not medical advice: it does not diagnose, interpret test results, recommend treatment, discuss medication doses, give medication advice, suggest hormone manipulation or set out a treatment protocol.</p>
        <p class="field-help">Saved in this browser only. No account, network call, AI service or external page is loaded. Source links open on the publisher's site in a new tab.</p>
        ${isUnder18() ? '<p class="fineprint">Under-18 mode: general study reference only. Ask a trusted adult, teacher or clinician about anything that concerns you; this toolkit does not give treatment advice.</p>' : ''}
      </section>
      ${endocrinologyGlossaryHTML()}
      ${endocrinologySourcesHTML()}
      ${endocrinologyFlashcardsHTML()}
      ${endocrinologyQuestionsHTML()}
    </section>`;
  }

  function saveEndocrinologyTerm() {
    const termEl = $('#endo-term-name');
    const definitionEl = $('#endo-term-definition');
    const error = $('#endo-term-error');
    const term = termEl ? clampEndocrinologyText(termEl.value, ENDOCRINOLOGY_TERM_MAX).trim() : '';
    const definition = definitionEl ? clampEndocrinologyText(definitionEl.value, ENDOCRINOLOGY_DEFINITION_MAX).trim() : '';
    if (!term || !definition) {
      endocrinologyError(error, 'Add both a term and a definition.');
      if (!term && termEl) termEl.focus();
      else if (definitionEl) definitionEl.focus();
      return;
    }
    if (endocrinologyScopeIssue(`${term} ${definition}`)) {
      endocrinologyError(error, ENDOCRINOLOGY_SCOPE_MESSAGE);
      if (definitionEl) definitionEl.focus();
      return;
    }
    endocrinology.terms.push({ id: uid('endocrinology-term'), term, definition });
    saveEndocrinology();
    renderCurrent();
    toast('Glossary term saved.');
  }

  function updateEndocrinologyTerm(form) {
    const term = endocrinology.terms.find((entry) => entry.id === form.dataset.id);
    if (!term) return;
    const termField = form.elements.namedItem('term');
    const definitionField = form.elements.namedItem('definition');
    const nextTerm = termField ? clampEndocrinologyText(termField.value, ENDOCRINOLOGY_TERM_MAX).trim() : '';
    const nextDefinition = definitionField ? clampEndocrinologyText(definitionField.value, ENDOCRINOLOGY_DEFINITION_MAX).trim() : '';
    const error = form.querySelector('[data-endocrinology-edit-error]');
    if (!nextTerm || !nextDefinition) {
      endocrinologyError(error, 'Add both a term and a definition.');
      if (!nextTerm && termField) termField.focus();
      else if (definitionField) definitionField.focus();
      return;
    }
    if (endocrinologyScopeIssue(`${nextTerm} ${nextDefinition}`)) {
      endocrinologyError(error, ENDOCRINOLOGY_SCOPE_MESSAGE);
      if (definitionField) definitionField.focus();
      return;
    }
    term.term = nextTerm;
    term.definition = nextDefinition;
    saveEndocrinology();
    renderCurrent();
    toast('Glossary term updated.');
  }

  function removeEndocrinologyTerm(id) {
    endocrinology.terms = endocrinology.terms.filter((entry) => entry.id !== id);
    saveEndocrinology();
    renderCurrent();
    toast('Glossary term deleted.');
  }

  function saveEndocrinologyQuestion() {
    const textEl = $('#endo-question-text');
    const professionalEl = $('#endo-question-professional');
    const noteEl = $('#endo-question-note');
    const error = $('#endo-question-error');
    const text = textEl ? clampEndocrinologyText(textEl.value, ENDOCRINOLOGY_QUESTION_MAX).trim() : '';
    const note = noteEl ? clampEndocrinologyText(noteEl.value, ENDOCRINOLOGY_QUESTION_NOTE_MAX).trim() : '';
    if (!text) {
      endocrinologyError(error, 'Add a question before saving.');
      if (textEl) textEl.focus();
      return;
    }
    if (endocrinologyScopeIssue(`${text} ${note}`)) {
      endocrinologyError(error, ENDOCRINOLOGY_SCOPE_MESSAGE);
      if (textEl) textEl.focus();
      return;
    }
    endocrinology.questions.push({
      id: uid('endocrinology-question'),
      text,
      professional: professionalEl && ENDOCRINOLOGY_PROFESSIONALS.some((person) => person.value === professionalEl.value) ? professionalEl.value : 'gp',
      note,
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    saveEndocrinology();
    renderCurrent();
    toast('Question saved in this browser.');
  }

  function updateEndocrinologyQuestion(form) {
    const question = endocrinology.questions.find((entry) => entry.id === form.dataset.id);
    if (!question) return;
    const textField = form.elements.namedItem('text');
    const professionalField = form.elements.namedItem('professional');
    const noteField = form.elements.namedItem('note');
    const text = textField ? clampEndocrinologyText(textField.value, ENDOCRINOLOGY_QUESTION_MAX).trim() : '';
    const note = noteField ? clampEndocrinologyText(noteField.value, ENDOCRINOLOGY_QUESTION_NOTE_MAX).trim() : '';
    const error = form.querySelector('[data-endocrinology-edit-error]');
    if (!text) {
      endocrinologyError(error, 'Add a question before saving.');
      if (textField) textField.focus();
      return;
    }
    if (endocrinologyScopeIssue(`${text} ${note}`)) {
      endocrinologyError(error, ENDOCRINOLOGY_SCOPE_MESSAGE);
      if (textField) textField.focus();
      return;
    }
    question.text = text;
    question.professional = professionalField && ENDOCRINOLOGY_PROFESSIONALS.some((person) => person.value === professionalField.value) ? professionalField.value : 'gp';
    question.note = note;
    saveEndocrinology();
    renderCurrent();
    toast('Question updated.');
  }

  function setEndocrinologyQuestionStatus(select) {
    const question = endocrinology.questions.find((entry) => entry.id === select.dataset.id);
    if (!question) return;
    question.status = ENDOCRINOLOGY_QUESTION_STATUSES.some((status) => status.value === select.value) ? select.value : 'open';
    saveEndocrinology();
    renderCurrent();
    toast('Question status saved.');
  }

  function removeEndocrinologyQuestion(id) {
    endocrinology.questions = endocrinology.questions.filter((entry) => entry.id !== id);
    saveEndocrinology();
    renderCurrent();
    toast('Question deleted.');
  }

  function applyEndocrinologyTermFilter() {
    const query = endoTermQuery.trim().toLowerCase();
    const cards = $$('[data-endo-term]');
    let shown = 0;
    cards.forEach((card) => {
      const matches = !query || String(card.dataset.search || '').includes(query);
      card.hidden = !matches;
      if (matches) shown += 1;
    });
    const count = $('#endo-term-count');
    if (count) count.textContent = query ? `${shown} of ${cards.length}` : `${cards.length} terms`;
    const status = $('#endo-term-search-status');
    if (status) status.textContent = query ? `Showing ${shown} of ${cards.length} matching terms.` : `Showing all ${cards.length} terms.`;
    const empty = $('#endo-search-empty');
    if (empty) empty.hidden = !(query && shown === 0);
  }

  /* ---------- NTMaxing & Charisma toolkit ---------- */

  function clampCharismaText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultCharisma() {
    return { version: 1, practice: [], journal: [], weeks: {} };
  }

  function normalizeCharismaPractice(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `charisma-practice-${index}`),
        date: isHabitDate(entry.date) ? entry.date : '',
        context: clampCharismaText(entry.context, CHARISMA_CONTEXT_MAX).trim(),
        opener: clampCharismaText(entry.opener, CHARISMA_OPENER_MAX).trim(),
        done: entry.done === true,
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
      }))
      .filter((entry) => entry.date && entry.context && entry.opener);
  }

  function normalizeCharismaJournal(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `charisma-journal-${index}`),
        date: isHabitDate(entry.date) ? entry.date : '',
        text: clampCharismaText(entry.text, CHARISMA_JOURNAL_MAX).trim(),
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
      }))
      .filter((entry) => entry.date && entry.text);
  }

  function normalizeCharismaWeeks(raw) {
    const weeks = {};
    if (!raw || typeof raw !== 'object') return weeks;
    for (const [date, entry] of Object.entries(raw)) {
      if (!isHabitDate(date) || habitWeek(date) !== date || !entry || typeof entry !== 'object') continue;
      const ticks = {};
      for (const habit of CHARISMA_HABITS) ticks[habit.key] = entry[habit.key] === true;
      if (CHARISMA_HABITS.some((habit) => ticks[habit.key])) weeks[date] = ticks;
    }
    return weeks;
  }

  function loadCharisma() {
    const base = defaultCharisma();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(CHARISMA_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        practice: normalizeCharismaPractice(parsed.practice),
        journal: normalizeCharismaJournal(parsed.journal),
        weeks: normalizeCharismaWeeks(parsed.weeks),
      };
    } catch (e) { return base; }
  }

  function sortedCharismaPractice() {
    return charisma.practice.slice().sort((a, b) => b.date.localeCompare(a.date)
      || String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  function sortedCharismaJournal() {
    return charisma.journal.slice().sort((a, b) => b.date.localeCompare(a.date)
      || String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  function charismaNextPractice() {
    const open = charisma.practice.filter((entry) => !entry.done);
    if (!open.length) return null;
    const today = todayISO();
    const upcoming = open.filter((entry) => entry.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));
    return upcoming[0] || open.slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  }

  function charismaStatusLine() {
    const practice = charisma.practice.length;
    const done = charisma.practice.filter((entry) => entry.done).length;
    const journal = charisma.journal.length;
    const weeks = Object.keys(charisma.weeks).length;
    const next = charismaNextPractice();
    const nextBit = next ? ` Next up: ${esc(next.context)} (${esc(formatShort(next.date))}).` : '';
    return `${practice} conversation practice${practice === 1 ? '' : 's'} (${done} done) · ${journal} journal entr${journal === 1 ? 'y' : 'ies'} · ${weeks} weekly checklist${weeks === 1 ? '' : 's'} saved.${nextBit}`;
  }

  function charismaPracticeEntryHTML(entry) {
    return `<article class="item charisma-practice" data-practice-id="${esc(entry.id)}">
      <div class="item-body">
        <div class="section-head">
          <p class="item-date">${esc(formatLong(entry.date))}</p>
          <span class="pill${entry.done ? ' pill-ok' : ''}">${entry.done ? 'Done' : 'Planned'}</span>
        </div>
        <p class="item-text"><strong>Context:</strong> ${esc(entry.context)}</p>
        <p class="item-text"><strong>Respectful opener:</strong> ${esc(entry.opener)}</p>
        <div class="chip-row" style="margin-top:12px">
          <button class="btn btn-secondary btn-sm" type="button" data-action="charisma-practice-done" data-id="${esc(entry.id)}" data-focus-key="charisma-practice-done-${esc(entry.id)}" aria-pressed="${entry.done}">${entry.done ? 'Done — undo' : 'Mark done'}</button>
        </div>
        <details class="skincare-product-edit">
          <summary>Edit practice</summary>
          <form data-form="charisma-practice-edit" data-id="${esc(entry.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Date</span>
              <input id="charisma-practice-edit-date-${esc(entry.id)}" name="date" type="date" value="${esc(entry.date)}" required>
            </label>
            <label class="field">
              <span class="field-label">Context</span>
              <input id="charisma-practice-edit-context-${esc(entry.id)}" name="context" type="text" maxlength="${CHARISMA_CONTEXT_MAX}" value="${esc(entry.context)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Respectful opener</span>
              <textarea id="charisma-practice-edit-opener-${esc(entry.id)}" name="opener" maxlength="${CHARISMA_OPENER_MAX}">${esc(entry.opener)}</textarea>
            </label>
            <p class="field-error" data-charisma-edit-error hidden>Add a date, context and respectful opener before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="charisma-practice-save-${esc(entry.id)}" style="margin-top:12px">Save practice</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="charisma-practice-remove" data-id="${esc(entry.id)}" data-focus-key="charisma-practice-remove-${esc(entry.id)}" aria-label="Delete practice for ${esc(entry.date)}">Delete</button>
    </article>`;
  }

  function charismaPracticeHTML() {
    const entries = sortedCharismaPractice();
    return `<section class="card" id="charisma-practice" aria-labelledby="charisma-practice-heading">
        <div class="section-head"><h2 id="charisma-practice-heading">Conversation practice</h2><span class="pill">${entries.length} saved</span></div>
        <p class="lede">Plan one low-pressure conversation at a time. Note the context, write a respectful opener you could actually say, then mark it done once you have tried it.</p>
        <form data-form="charisma-practice" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Practice date</span>
            <input id="charisma-practice-date" name="date" type="date" value="${esc(todayISO())}" required>
          </label>
          <label class="field">
            <span class="field-label">Context</span>
            <input id="charisma-practice-context" name="context" type="text" maxlength="${CHARISMA_CONTEXT_MAX}" placeholder="e.g. Lunch queue with a classmate" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Respectful opener</span>
            <textarea id="charisma-practice-opener" name="opener" maxlength="${CHARISMA_OPENER_MAX}" placeholder="e.g. Hi, I'm Sam — how's your week going?"></textarea>
          </label>
          <p class="field-help">Friendly, brief and easy to decline. Do not comment on someone's body or appearance.</p>
          <p class="field-error" id="charisma-practice-error" hidden>Add a date, context and respectful opener before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="charisma-practice-add" style="margin-top:8px">Save practice</button>
        </form>
        ${entries.length
          ? `<div class="item-list">${entries.map((entry) => charismaPracticeEntryHTML(entry)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No conversation practice saved yet. Add a date, context and respectful opener above, then mark it done after you try it.</p>'}
      </section>`;
  }

  function charismaJournalEntryHTML(entry) {
    return `<article class="item charisma-journal" data-journal-id="${esc(entry.id)}">
      <div class="item-body">
        <p class="item-date">${esc(formatLong(entry.date))}</p>
        <p class="item-text" style="white-space:pre-wrap">${esc(entry.text)}</p>
        <details class="skincare-product-edit">
          <summary>Edit reflection</summary>
          <form data-form="charisma-journal-edit" data-id="${esc(entry.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Date</span>
              <input id="charisma-journal-edit-date-${esc(entry.id)}" name="date" type="date" value="${esc(entry.date)}" required>
            </label>
            <label class="field">
              <span class="field-label">Reflection</span>
              <textarea id="charisma-journal-edit-text-${esc(entry.id)}" name="text" maxlength="${CHARISMA_JOURNAL_MAX}">${esc(entry.text)}</textarea>
            </label>
            <p class="field-error" data-charisma-journal-edit-error hidden>Add a date and reflection before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="charisma-journal-save-${esc(entry.id)}" style="margin-top:12px">Save reflection</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="charisma-journal-remove" data-id="${esc(entry.id)}" data-focus-key="charisma-journal-remove-${esc(entry.id)}" aria-label="Delete reflection for ${esc(entry.date)}">Delete</button>
    </article>`;
  }

  function charismaJournalHTML() {
    const entries = sortedCharismaJournal();
    return `<section class="card" id="charisma-journal" aria-labelledby="charisma-journal-heading">
        <div class="section-head"><h2 id="charisma-journal-heading">Private reflection journal</h2><span class="pill">${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}</span></div>
        <p class="lede">Write a dated reflection after a conversation or social moment: what you tried, what landed and what you would do differently.</p>
        <p class="field-help">Private to this browser. Nothing here is posted, published or sent anywhere.</p>
        <form data-form="charisma-journal" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Reflection date</span>
            <input id="charisma-journal-date" name="date" type="date" value="${esc(todayISO())}" required>
          </label>
          <label class="field">
            <span class="field-label">Reflection</span>
            <textarea id="charisma-journal-text" name="text" maxlength="${CHARISMA_JOURNAL_MAX}" placeholder="e.g. I opened with a simple question and let them finish before I spoke."></textarea>
          </label>
          <p class="field-error" id="charisma-journal-error" hidden>Add a date and reflection before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="charisma-journal-add" style="margin-top:8px">Save reflection</button>
        </form>
        ${entries.length
          ? `<div class="item-list">${entries.map((entry) => charismaJournalEntryHTML(entry)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No reflections saved yet. Add a dated entry after a conversation or social moment — only you can see it in this browser.</p>'}
      </section>`;
  }

  function charismaWeekTicks(week) {
    return charisma.weeks[week] || {};
  }

  function charismaWeekMeta(week) {
    const label = $('#charisma-week-label');
    if (label) label.textContent = `Showing week of ${formatLong(week)}.`;
    const pill = $('#charisma-week-pill');
    if (pill) pill.textContent = `Week of ${formatShort(week)}`;
  }

  function charismaWeekHistoryHTML() {
    const weeks = Object.keys(charisma.weeks).sort().reverse();
    if (!weeks.length) return '<p class="field-help">No weekly checklists saved yet.</p>';
    return weeks.map((week) => {
      const ticks = charismaWeekTicks(week);
      const ticked = CHARISMA_HABITS.filter((habit) => ticks[habit.key]);
      return `<div class="card-soft stack">
        <div class="section-head"><strong>Week of ${esc(formatShort(week))}</strong><span class="pill">${ticked.length} of ${CHARISMA_HABITS.length}</span></div>
        <p class="item-text">${esc(ticked.map((habit) => habit.label).join(' · '))}</p>
        <button class="btn btn-secondary btn-sm" type="button" data-action="charisma-week-open" data-id="${esc(week)}" data-focus-key="charisma-week-open-${esc(week)}">Open week</button>
      </div>`;
    }).join('');
  }

  function charismaHabitsHTML() {
    const today = todayISO();
    const week = habitWeek(today);
    const ticks = charismaWeekTicks(week);
    return `<section class="card" id="charisma-habits" aria-labelledby="charisma-habits-heading">
        <div class="section-head"><h2 id="charisma-habits-heading">Weekly confidence checklist</h2><span class="pill" id="charisma-week-pill">Week of ${esc(formatShort(week))}</span></div>
        <p class="lede">Tick the confidence habits you practised this week. Each week is stored separately, so a new week never overwrites an older one.</p>
        <form data-form="charisma-week" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Pick a date in the week</span>
            <input id="charisma-week-date" name="date" type="date" value="${esc(today)}" max="${esc(today)}" required>
          </label>
          <p class="field-help" id="charisma-week-label">Showing week of ${esc(formatLong(week))}.</p>
          <div class="stack" style="gap:8px">
            ${CHARISMA_HABITS.map((habit) => `<label class="check-row" style="margin-top:0"><input id="charisma-habit-${esc(habit.key)}" type="checkbox" name="${esc(habit.key)}" data-charisma-habit="${esc(habit.key)}"${ticks[habit.key] ? ' checked' : ''}><span>${esc(habit.label)}</span></label>`).join('')}
          </div>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="charisma-week-save">Save weekly checklist</button>
        </form>
        <h3 style="margin-top:24px">Saved weeks</h3>
        <div class="stack" id="charisma-week-history" aria-live="polite">${charismaWeekHistoryHTML()}</div>
      </section>`;
  }

  function charismaToolkitHTML() {
    return `<section id="charisma-toolkit" class="stack-lg" aria-labelledby="charisma-heading">
      <section class="card">
        <p class="meta">NTMaxing &amp; Charisma</p>
        <h2 id="charisma-heading" style="margin-top:8px">Conversation practice and confidence toolkit</h2>
        <p class="lede">Plan a dated conversation practice with a respectful opener, keep a private reflection journal, and tick a weekly confidence habit checklist. Everything stays in this browser; nothing is posted, scored or shared.</p>
        <p class="field-help">Saved in this browser only. No account, network call, AI service or external page is loaded. Your existing goals, photos and progress stay where they are.</p>
        ${isUnder18() ? '<p class="fineprint">Under-18 mode: practise respectful, low-pressure conversation and keep anything uncomfortable out of the journal. Ask a trusted adult if something worries you.</p>' : ''}
      </section>
      ${charismaPracticeHTML()}
      ${charismaJournalHTML()}
      ${charismaHabitsHTML()}
    </section>`;
  }

  function selectCharismaWeek(form, date) {
    if (!isHabitDate(date) || date > todayISO()) return;
    const week = habitWeek(date);
    const fields = form.elements;
    const dateField = fields.namedItem('date');
    if (dateField) dateField.value = week;
    const ticks = charismaWeekTicks(week);
    for (const habit of CHARISMA_HABITS) {
      const box = fields.namedItem(habit.key);
      if (box) box.checked = ticks[habit.key] === true;
    }
    charismaWeekMeta(week);
  }

  function saveCharismaPractice() {
    const dateEl = $('#charisma-practice-date');
    const contextEl = $('#charisma-practice-context');
    const openerEl = $('#charisma-practice-opener');
    const error = $('#charisma-practice-error');
    const date = dateEl ? dateEl.value : '';
    const context = contextEl ? clampCharismaText(contextEl.value, CHARISMA_CONTEXT_MAX).trim() : '';
    const opener = openerEl ? clampCharismaText(openerEl.value, CHARISMA_OPENER_MAX).trim() : '';
    if (!isHabitDate(date) || !context || !opener) {
      if (error) {
        error.textContent = 'Add a date, context and respectful opener before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateEl) dateEl.focus();
      else if (!context && contextEl) contextEl.focus();
      else if (openerEl) openerEl.focus();
      return;
    }
    charisma.practice.push({
      id: uid('charisma-practice'),
      date,
      context,
      opener,
      done: false,
      createdAt: new Date().toISOString(),
      updatedAt: '',
    });
    saveCharisma();
    renderCurrent();
    toast('Conversation practice saved in this browser.');
  }

  function updateCharismaPractice(form) {
    const entry = charisma.practice.find((item) => item.id === form.dataset.id);
    if (!entry) return;
    const dateField = form.elements.namedItem('date');
    const contextField = form.elements.namedItem('context');
    const openerField = form.elements.namedItem('opener');
    const date = dateField ? dateField.value : '';
    const context = contextField ? clampCharismaText(contextField.value, CHARISMA_CONTEXT_MAX).trim() : '';
    const opener = openerField ? clampCharismaText(openerField.value, CHARISMA_OPENER_MAX).trim() : '';
    const error = form.querySelector('[data-charisma-edit-error]');
    if (!isHabitDate(date) || !context || !opener) {
      if (error) {
        error.textContent = 'Add a date, context and respectful opener before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateField) dateField.focus();
      else if (!context && contextField) contextField.focus();
      else if (openerField) openerField.focus();
      return;
    }
    entry.date = date;
    entry.context = context;
    entry.opener = opener;
    entry.updatedAt = new Date().toISOString();
    saveCharisma();
    renderCurrent();
    toast('Conversation practice updated.');
  }

  function toggleCharismaPracticeDone(id) {
    const entry = charisma.practice.find((item) => item.id === id);
    if (!entry) return;
    entry.done = !entry.done;
    entry.updatedAt = new Date().toISOString();
    saveCharisma();
    renderCurrent();
    toast(entry.done ? 'Practice marked done.' : 'Practice marked not done yet.');
  }

  function removeCharismaPractice(id) {
    charisma.practice = charisma.practice.filter((entry) => entry.id !== id);
    saveCharisma();
    renderCurrent();
    toast('Conversation practice deleted.');
  }

  function saveCharismaJournal() {
    const dateEl = $('#charisma-journal-date');
    const textEl = $('#charisma-journal-text');
    const error = $('#charisma-journal-error');
    const date = dateEl ? dateEl.value : '';
    const text = textEl ? clampCharismaText(textEl.value, CHARISMA_JOURNAL_MAX).trim() : '';
    if (!isHabitDate(date) || !text) {
      if (error) {
        error.textContent = 'Add a date and reflection before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateEl) dateEl.focus();
      else if (textEl) textEl.focus();
      return;
    }
    charisma.journal.push({
      id: uid('charisma-journal'),
      date,
      text,
      createdAt: new Date().toISOString(),
      updatedAt: '',
    });
    saveCharisma();
    renderCurrent();
    toast('Reflection saved privately in this browser.');
  }

  function updateCharismaJournal(form) {
    const entry = charisma.journal.find((item) => item.id === form.dataset.id);
    if (!entry) return;
    const dateField = form.elements.namedItem('date');
    const textField = form.elements.namedItem('text');
    const date = dateField ? dateField.value : '';
    const text = textField ? clampCharismaText(textField.value, CHARISMA_JOURNAL_MAX).trim() : '';
    const error = form.querySelector('[data-charisma-journal-edit-error]');
    if (!isHabitDate(date) || !text) {
      if (error) {
        error.textContent = 'Add a date and reflection before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateField) dateField.focus();
      else if (textField) textField.focus();
      return;
    }
    entry.date = date;
    entry.text = text;
    entry.updatedAt = new Date().toISOString();
    saveCharisma();
    renderCurrent();
    toast('Reflection updated.');
  }

  function removeCharismaJournal(id) {
    charisma.journal = charisma.journal.filter((entry) => entry.id !== id);
    saveCharisma();
    renderCurrent();
    toast('Reflection deleted.');
  }

  function saveCharismaWeek(form) {
    const dateField = form.elements.namedItem('date');
    const date = dateField ? dateField.value : '';
    if (!isHabitDate(date) || date > todayISO()) {
      toast('Pick a valid date in the current or a past week.');
      return;
    }
    const week = habitWeek(date);
    const ticks = {};
    let any = false;
    for (const habit of CHARISMA_HABITS) {
      const box = form.elements.namedItem(habit.key);
      ticks[habit.key] = !!(box && box.checked);
      if (ticks[habit.key]) any = true;
    }
    if (any) charisma.weeks[week] = ticks;
    else delete charisma.weeks[week];
    saveCharisma();
    const history = $('#charisma-week-history');
    if (history) history.innerHTML = charismaWeekHistoryHTML();
    charismaWeekMeta(week);
    toast(any ? 'Weekly confidence checklist saved.' : 'Weekly checklist cleared for that week.');
  }

  /* ---------- Debloating wellbeing journal toolkit ---------- */

  function clampDebloatText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function defaultDebloating() {
    return { version: 1, journal: [], routine: {}, reflections: {} };
  }

  function normalizeDebloatJournal(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `debloat-journal-${index}`),
        date: isHabitDate(entry.date) ? entry.date : '',
        comfort: clampDebloatText(entry.comfort, DEBLOAT_COMFORT_MAX).trim(),
        hydration: clampDebloatText(entry.hydration, DEBLOAT_HYDRATION_MAX).trim(),
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
      }))
      .filter((entry) => entry.date && (entry.comfort || entry.hydration));
  }

  function normalizeDebloatRoutine(raw) {
    const days = {};
    if (!raw || typeof raw !== 'object') return days;
    for (const [date, entry] of Object.entries(raw)) {
      if (!isHabitDate(date) || !entry || typeof entry !== 'object') continue;
      const ticks = {};
      for (const item of DEBLOAT_ROUTINE) ticks[item.key] = entry[item.key] === true;
      if (DEBLOAT_ROUTINE.some((item) => ticks[item.key])) days[date] = ticks;
    }
    return days;
  }

  function normalizeDebloatReflections(raw) {
    const weeks = {};
    if (!raw || typeof raw !== 'object') return weeks;
    for (const [date, text] of Object.entries(raw)) {
      if (!isHabitDate(date) || habitWeek(date) !== date || typeof text !== 'string') continue;
      const clean = clampDebloatText(text, DEBLOAT_REFLECTION_MAX).trim();
      if (clean) weeks[date] = clean;
    }
    return weeks;
  }

  function loadDebloating() {
    const base = defaultDebloating();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(DEBLOAT_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        journal: normalizeDebloatJournal(parsed.journal),
        routine: normalizeDebloatRoutine(parsed.routine),
        reflections: normalizeDebloatReflections(parsed.reflections),
      };
    } catch (e) { return base; }
  }

  function sortedDebloatJournal() {
    return debloating.journal.slice().sort((a, b) => b.date.localeCompare(a.date)
      || String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  function debloatStatusLine() {
    const entries = debloating.journal.length;
    const days = Object.keys(debloating.routine).length;
    const weeks = Object.keys(debloating.reflections).length;
    return `${entries} journal entr${entries === 1 ? 'y' : 'ies'} · ${days} routine day${days === 1 ? '' : 's'} · ${weeks} weekly reflection${weeks === 1 ? '' : 's'} saved.`;
  }

  function debloatJournalEntryHTML(entry) {
    return `<article class="item debloat-journal" data-journal-id="${esc(entry.id)}">
      <div class="item-body">
        <p class="item-date">${esc(formatLong(entry.date))}</p>
        ${entry.comfort ? `<p class="item-text"><strong>Comfort:</strong> ${esc(entry.comfort)}</p>` : ''}
        ${entry.hydration ? `<p class="item-text"><strong>Hydration:</strong> ${esc(entry.hydration)}</p>` : ''}
        <details class="skincare-product-edit">
          <summary>Edit journal entry</summary>
          <form data-form="debloat-journal-edit" data-id="${esc(entry.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Date</span>
              <input id="debloat-journal-edit-date-${esc(entry.id)}" name="date" type="date" value="${esc(entry.date)}" required>
            </label>
            <label class="field">
              <span class="field-label">Comfort notice</span>
              <textarea id="debloat-journal-edit-comfort-${esc(entry.id)}" name="comfort" maxlength="${DEBLOAT_COMFORT_MAX}">${esc(entry.comfort)}</textarea>
            </label>
            <label class="field">
              <span class="field-label">Hydration notice</span>
              <textarea id="debloat-journal-edit-hydration-${esc(entry.id)}" name="hydration" maxlength="${DEBLOAT_HYDRATION_MAX}">${esc(entry.hydration)}</textarea>
            </label>
            <p class="field-error" data-debloat-journal-edit-error hidden>Add a date and at least one comfort or hydration note before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="debloat-journal-save-${esc(entry.id)}" style="margin-top:12px">Save journal entry</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="debloat-journal-remove" data-id="${esc(entry.id)}" data-focus-key="debloat-journal-remove-${esc(entry.id)}" aria-label="Delete journal entry for ${esc(entry.date)}">Delete</button>
    </article>`;
  }

  function debloatJournalHTML() {
    const entries = sortedDebloatJournal();
    return `<section class="card" id="debloat-journal" aria-labelledby="debloat-journal-heading">
        <div class="section-head"><h2 id="debloat-journal-heading">Daily comfort and hydration journal</h2><span class="pill">${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}</span></div>
        <p class="lede">Write what you noticed about comfort and hydration today in your own words. These are personal observations, not measurements — no numbers, targets or scores.</p>
        <p class="field-help">Private to this browser. Nothing here is posted, published or sent anywhere.</p>
        <form data-form="debloat-journal" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Journal date</span>
            <input id="debloat-journal-date" name="date" type="date" value="${esc(todayISO())}" required>
          </label>
          <label class="field">
            <span class="field-label">Comfort notice</span>
            <textarea id="debloat-journal-comfort" name="comfort" maxlength="${DEBLOAT_COMFORT_MAX}" placeholder="e.g. Felt comfortable through the afternoon; clothes sat easily."></textarea>
          </label>
          <label class="field">
            <span class="field-label">Hydration notice</span>
            <textarea id="debloat-journal-hydration" name="hydration" maxlength="${DEBLOAT_HYDRATION_MAX}" placeholder="e.g. Sipped water with meals and kept a bottle nearby."></textarea>
          </label>
          <p class="field-error" id="debloat-journal-error" hidden>Add a date and at least one comfort or hydration note before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="debloat-journal-add" style="margin-top:8px">Save journal entry</button>
        </form>
        ${entries.length
          ? `<div class="item-list">${entries.map((entry) => debloatJournalEntryHTML(entry)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No journal entries saved yet. Add a dated note about comfort or hydration in your own words.</p>'}
      </section>`;
  }

  function debloatRoutineTicks(date) {
    return debloating.routine[date] || {};
  }

  function debloatRoutineMeta(date) {
    const label = $('#debloat-routine-label');
    if (label) label.textContent = `Showing routine checkoffs for ${formatLong(date)}.`;
    const pill = $('#debloat-routine-pill');
    if (pill) pill.textContent = formatShort(date);
  }

  function debloatRoutineHistoryHTML() {
    const days = Object.keys(debloating.routine).sort().reverse();
    if (!days.length) return '<p class="field-help">No routine days saved yet.</p>';
    return days.map((date) => {
      const ticks = debloatRoutineTicks(date);
      const ticked = DEBLOAT_ROUTINE.filter((item) => ticks[item.key]);
      return `<div class="card-soft stack">
        <div class="section-head"><strong>${esc(formatLong(date))}</strong><span class="pill">${ticked.length} of ${DEBLOAT_ROUTINE.length}</span></div>
        <p class="item-text">${esc(ticked.map((item) => item.label).join(' · '))}</p>
        <button class="btn btn-secondary btn-sm" type="button" data-action="debloat-day-open" data-id="${esc(date)}" data-focus-key="debloat-day-open-${esc(date)}">Open day</button>
      </div>`;
    }).join('');
  }

  function debloatRoutineHTML() {
    const today = todayISO();
    const ticks = debloatRoutineTicks(today);
    return `<section class="card" id="debloat-routine" aria-labelledby="debloat-routine-heading">
        <div class="section-head"><h2 id="debloat-routine-heading">Routine calendar</h2><span class="pill" id="debloat-routine-pill">${esc(formatShort(today))}</span></div>
        <p class="lede">Tick the simple routines you did on a day. Each day is stored on its own, so a new day never overwrites an earlier one.</p>
        <form data-form="debloat-routine" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Pick a day</span>
            <input id="debloat-routine-date" name="date" type="date" value="${esc(today)}" max="${esc(today)}" required>
          </label>
          <p class="field-help" id="debloat-routine-label">Showing routine checkoffs for ${esc(formatLong(today))}.</p>
          <div class="stack" style="gap:8px">
            ${DEBLOAT_ROUTINE.map((item) => `<label class="check-row" style="margin-top:0"><input id="debloat-routine-${esc(item.key)}" type="checkbox" name="${esc(item.key)}" data-debloat-routine="${esc(item.key)}"${ticks[item.key] ? ' checked' : ''}><span>${esc(item.label)}</span></label>`).join('')}
          </div>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="debloat-routine-save">Save routine day</button>
        </form>
        <h3 style="margin-top:24px">Saved routine days</h3>
        <div class="stack" id="debloat-routine-history" aria-live="polite">${debloatRoutineHistoryHTML()}</div>
      </section>`;
  }

  function debloatWeekMeta(week) {
    const label = $('#debloat-week-label');
    if (label) label.textContent = `Showing week of ${formatLong(week)}.`;
    const pill = $('#debloat-week-pill');
    if (pill) pill.textContent = `Week of ${formatShort(week)}`;
  }

  function debloatWeekHistoryHTML() {
    const weeks = Object.keys(debloating.reflections).sort().reverse();
    if (!weeks.length) return '<p class="field-help">No weekly reflections saved yet.</p>';
    return weeks.map((week) => `<div class="card-soft stack">
        <div class="section-head"><strong>Week of ${esc(formatShort(week))}</strong><span class="pill">Saved</span></div>
        <p class="item-text" style="white-space:pre-wrap">${esc(debloating.reflections[week])}</p>
        <div class="btn-row">
          <button class="btn btn-secondary btn-sm" type="button" data-action="debloat-week-open" data-id="${esc(week)}" data-focus-key="debloat-week-open-${esc(week)}">Open week</button>
          <button class="btn btn-text" type="button" data-action="debloat-week-remove" data-id="${esc(week)}" data-focus-key="debloat-week-remove-${esc(week)}" aria-label="Delete reflection for week of ${esc(week)}">Delete</button>
        </div>
      </div>`).join('');
  }

  function debloatWeekHTML() {
    const today = todayISO();
    const week = habitWeek(today);
    return `<section class="card" id="debloat-week" aria-labelledby="debloat-week-heading">
        <div class="section-head"><h2 id="debloat-week-heading">Weekly reflection</h2><span class="pill" id="debloat-week-pill">Week of ${esc(formatShort(week))}</span></div>
        <p class="lede">Write one short reflection for the week: what felt comfortable, what helped your routine and what you want to remember next week.</p>
        <p class="field-help">Pick any day in a week. Each week’s reflection is saved separately under that week, so weeks never overwrite each other.</p>
        <form data-form="debloat-week" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Pick a day in the week</span>
            <input id="debloat-week-date" name="date" type="date" value="${esc(week)}" max="${esc(today)}" required>
          </label>
          <p class="field-help" id="debloat-week-label">Showing week of ${esc(formatLong(week))}.</p>
          <label class="field">
            <span class="field-label">Weekly reflection</span>
            <textarea id="debloat-week-text" name="text" maxlength="${DEBLOAT_REFLECTION_MAX}" placeholder="e.g. Steady meals and a short walk most days felt easier; I want to keep the evening wind-down.">${esc(debloating.reflections[week] || '')}</textarea>
          </label>
          <p class="field-error" id="debloat-week-error" hidden>Add a reflection before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="debloat-week-save">Save weekly reflection</button>
        </form>
        <h3 style="margin-top:24px">Saved weeks</h3>
        <div class="stack" id="debloat-week-history" aria-live="polite">${debloatWeekHistoryHTML()}</div>
      </section>`;
  }

  function debloatingToolkitHTML() {
    return `<section id="debloating-toolkit" class="stack-lg" aria-labelledby="debloating-heading">
      <section class="card">
        <p class="meta">Debloating</p>
        <h2 id="debloating-heading" style="margin-top:8px">Neutral wellbeing journal</h2>
        <p class="lede">A private place to notice daily comfort and hydration, tick a simple routine calendar and write a weekly reflection. Everything stays in this browser; nothing is posted, published, scored or shared.</p>
        <p class="field-help">Saved in this browser only. No account, network call, AI service or external page is loaded. Your existing goals, photos and progress stay where they are.</p>
        <p class="fineprint">A personal record only — not medical advice. If you feel unwell or worried about your health, talk to a GP or health professional.</p>
      </section>
      ${debloatJournalHTML()}
      ${debloatRoutineHTML()}
      ${debloatWeekHTML()}
    </section>`;
  }

  function saveDebloatJournal() {
    const dateEl = $('#debloat-journal-date');
    const comfortEl = $('#debloat-journal-comfort');
    const hydrationEl = $('#debloat-journal-hydration');
    const error = $('#debloat-journal-error');
    const date = dateEl ? dateEl.value : '';
    const comfort = comfortEl ? clampDebloatText(comfortEl.value, DEBLOAT_COMFORT_MAX).trim() : '';
    const hydration = hydrationEl ? clampDebloatText(hydrationEl.value, DEBLOAT_HYDRATION_MAX).trim() : '';
    if (!isHabitDate(date) || (!comfort && !hydration)) {
      if (error) {
        error.textContent = 'Add a date and at least one comfort or hydration note before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateEl) dateEl.focus();
      else if (!comfort && comfortEl) comfortEl.focus();
      else if (hydrationEl) hydrationEl.focus();
      return;
    }
    debloating.journal.push({
      id: uid('debloat-journal'),
      date,
      comfort,
      hydration,
      createdAt: new Date().toISOString(),
      updatedAt: '',
    });
    saveDebloating();
    renderCurrent();
    toast('Journal entry saved in this browser.');
  }

  function updateDebloatJournal(form) {
    const entry = debloating.journal.find((item) => item.id === form.dataset.id);
    if (!entry) return;
    const dateField = form.elements.namedItem('date');
    const comfortField = form.elements.namedItem('comfort');
    const hydrationField = form.elements.namedItem('hydration');
    const date = dateField ? dateField.value : '';
    const comfort = comfortField ? clampDebloatText(comfortField.value, DEBLOAT_COMFORT_MAX).trim() : '';
    const hydration = hydrationField ? clampDebloatText(hydrationField.value, DEBLOAT_HYDRATION_MAX).trim() : '';
    const error = form.querySelector('[data-debloat-journal-edit-error]');
    if (!isHabitDate(date) || (!comfort && !hydration)) {
      if (error) {
        error.textContent = 'Add a date and at least one comfort or hydration note before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateField) dateField.focus();
      else if (!comfort && comfortField) comfortField.focus();
      else if (hydrationField) hydrationField.focus();
      return;
    }
    entry.date = date;
    entry.comfort = comfort;
    entry.hydration = hydration;
    entry.updatedAt = new Date().toISOString();
    saveDebloating();
    renderCurrent();
    toast('Journal entry updated.');
  }

  function removeDebloatJournal(id) {
    debloating.journal = debloating.journal.filter((entry) => entry.id !== id);
    saveDebloating();
    renderCurrent();
    toast('Journal entry deleted.');
  }

  function selectDebloatDay(form, date) {
    if (!isHabitDate(date) || date > todayISO()) return;
    const dateField = form.elements.namedItem('date');
    if (dateField) dateField.value = date;
    const ticks = debloatRoutineTicks(date);
    for (const item of DEBLOAT_ROUTINE) {
      const box = form.elements.namedItem(item.key);
      if (box) box.checked = ticks[item.key] === true;
    }
    debloatRoutineMeta(date);
  }

  function saveDebloatRoutine(form) {
    const dateField = form.elements.namedItem('date');
    const date = dateField ? dateField.value : '';
    if (!isHabitDate(date) || date > todayISO()) {
      toast('Pick a valid date in the current or a past day.');
      return;
    }
    const ticks = {};
    let any = false;
    for (const item of DEBLOAT_ROUTINE) {
      const box = form.elements.namedItem(item.key);
      ticks[item.key] = !!(box && box.checked);
      if (ticks[item.key]) any = true;
    }
    if (any) debloating.routine[date] = ticks;
    else delete debloating.routine[date];
    saveDebloating();
    const history = $('#debloat-routine-history');
    if (history) history.innerHTML = debloatRoutineHistoryHTML();
    debloatRoutineMeta(date);
    toast(any ? 'Routine day saved.' : 'Routine checkoffs cleared for that day.');
  }

  function selectDebloatWeek(form, date) {
    if (!isHabitDate(date) || date > todayISO()) return;
    const week = habitWeek(date);
    const fields = form.elements;
    const dateField = fields.namedItem('date');
    if (dateField) dateField.value = week;
    const textField = fields.namedItem('text');
    if (textField) textField.value = debloating.reflections[week] || '';
    const error = form.querySelector('#debloat-week-error');
    if (error) error.hidden = true;
    debloatWeekMeta(week);
  }

  function saveDebloatWeek(form) {
    const dateField = form.elements.namedItem('date');
    const textField = form.elements.namedItem('text');
    const error = form.querySelector('#debloat-week-error');
    const date = dateField ? dateField.value : '';
    const text = textField ? clampDebloatText(textField.value, DEBLOAT_REFLECTION_MAX).trim() : '';
    if (date > todayISO()) {
      toast('Pick a valid date in the current or a past week.');
      return;
    }
    if (!isHabitDate(date) || !text) {
      if (error) {
        error.textContent = 'Add a reflection before saving.';
        error.hidden = false;
      }
      if (!isHabitDate(date) && dateField) dateField.focus();
      else if (textField) textField.focus();
      return;
    }
    const week = habitWeek(date);
    debloating.reflections[week] = text;
    saveDebloating();
    if (dateField) dateField.value = week;
    const history = $('#debloat-week-history');
    if (history) history.innerHTML = debloatWeekHistoryHTML();
    debloatWeekMeta(week);
    toast('Weekly reflection saved in this browser.');
  }

  function removeDebloatWeek(week) {
    if (!debloating.reflections[week]) return;
    delete debloating.reflections[week];
    saveDebloating();
    renderCurrent();
    toast('Weekly reflection deleted.');
  }

  /* ---------- Claim and evidence worksheet toolkit ---------- */

  function clampEvidenceText(value, max) {
    return String(value == null ? '' : value).slice(0, max);
  }

  function evidenceScopeIssue(text) {
    const value = String(text == null ? '' : text);
    return EVIDENCE_SCOPE_PATTERNS.some((pattern) => pattern.test(value));
  }

  function defaultEvidence() {
    return { version: 1, claims: [], questions: [] };
  }

  function defaultEvidenceChecklist() {
    const checklist = {};
    for (const item of EVIDENCE_CHECKLIST) checklist[item.key] = false;
    return checklist;
  }

  function normalizeEvidenceSources(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `evidence-source-${index}`),
        name: clampEvidenceText(entry.name, EVIDENCE_SOURCE_NAME_MAX).trim(),
        note: clampEvidenceText(entry.note, EVIDENCE_SOURCE_NOTE_MAX).trim(),
      }))
      .filter((entry) => entry.name && entry.note && !evidenceScopeIssue(`${entry.name} ${entry.note}`));
  }

  function normalizeEvidenceClaims(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => {
        const checklist = defaultEvidenceChecklist();
        const rawChecklist = entry.checklist && typeof entry.checklist === 'object' ? entry.checklist : {};
        for (const item of EVIDENCE_CHECKLIST) checklist[item.key] = rawChecklist[item.key] === true;
        return {
          id: String(entry.id || `evidence-claim-${index}`),
          text: clampEvidenceText(entry.text, EVIDENCE_CLAIM_MAX).trim(),
          sources: normalizeEvidenceSources(entry.sources),
          checklist,
          createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
          updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : '',
        };
      })
      .filter((entry) => entry.text && entry.sources.length >= 2 && !evidenceScopeIssue(entry.text));
  }

  function normalizeEvidenceQuestions(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.filter((entry) => entry && typeof entry === 'object')
      .map((entry, index) => ({
        id: String(entry.id || `evidence-question-${index}`),
        text: clampEvidenceText(entry.text, EVIDENCE_QUESTION_MAX).trim(),
        professional: EVIDENCE_PROFESSIONALS.some((person) => person.value === entry.professional) ? entry.professional : 'gp',
        note: clampEvidenceText(entry.note, EVIDENCE_QUESTION_NOTE_MAX).trim(),
        status: EVIDENCE_QUESTION_STATUSES.some((status) => status.value === entry.status) ? entry.status : 'open',
        createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : '',
      }))
      .filter((entry) => entry.text && !evidenceScopeIssue(`${entry.text} ${entry.note}`));
  }

  function loadEvidence() {
    const base = defaultEvidence();
    if (!storageOk) return base;
    try {
      const raw = localStorage.getItem(EVIDENCE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      return {
        version: 1,
        claims: normalizeEvidenceClaims(parsed.claims),
        questions: normalizeEvidenceQuestions(parsed.questions),
      };
    } catch (e) { return base; }
  }

  function evidenceProfessionalLabel(value) {
    return (EVIDENCE_PROFESSIONALS.find((person) => person.value === value) || {}).label || 'GP or doctor';
  }

  function evidenceStatusLabel(value) {
    return (EVIDENCE_QUESTION_STATUSES.find((status) => status.value === value) || {}).label || 'Open';
  }

  function evidenceStatusLine() {
    const claims = evidence.claims.length;
    const sources = evidence.claims.reduce((sum, claim) => sum + claim.sources.length, 0);
    const questions = evidence.questions.length;
    return `${claims} claim${claims === 1 ? '' : 's'} · ${sources} source${sources === 1 ? '' : 's'} · ${questions} question${questions === 1 ? '' : 's'} saved.`;
  }

  function evidenceCheckedCount(claim) {
    return EVIDENCE_CHECKLIST.filter((item) => claim.checklist[item.key]).length;
  }

  function evidenceSourceHTML(source) {
    return `<article class="item evidence-source" data-source-id="${esc(source.id)}">
      <div class="item-body">
        <p class="item-text"><strong>${esc(source.name)}</strong></p>
        <p class="item-text">${esc(source.note)}</p>
        <details class="skincare-product-edit">
          <summary>Edit source</summary>
          <form data-form="evidence-source-edit" data-id="${esc(source.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Source name</span>
              <input id="evidence-edit-source-name-${esc(source.id)}" name="name" type="text" maxlength="${EVIDENCE_SOURCE_NAME_MAX}" value="${esc(source.name)}" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Plain notes</span>
              <textarea id="evidence-edit-source-note-${esc(source.id)}" name="note" maxlength="${EVIDENCE_SOURCE_NOTE_MAX}">${esc(source.note)}</textarea>
            </label>
            <p class="field-error" data-evidence-source-edit-error hidden>Add a source name and plain note before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="evidence-source-save-${esc(source.id)}" style="margin-top:12px">Save source</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="evidence-source-remove" data-id="${esc(source.id)}" data-focus-key="evidence-source-${esc(source.id)}" aria-label="Delete source ${esc(source.name)}">Delete</button>
    </article>`;
  }

  function evidenceClaimCardHTML(claim) {
    const checked = evidenceCheckedCount(claim);
    const sourceCount = claim.sources.length;
    return `<article class="card-soft evidence-claim" data-claim-id="${esc(claim.id)}">
      <div class="section-head">
        <p class="item-text"><strong>Claim:</strong> ${esc(claim.text)}</p>
        <span class="pill">${sourceCount} ${sourceCount === 1 ? 'source' : 'sources'}</span>
      </div>
      <details class="skincare-product-edit">
        <summary>Edit claim</summary>
        <form data-form="evidence-claim-edit" data-id="${esc(claim.id)}" novalidate style="margin-top:12px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Short claim</span>
            <textarea id="evidence-edit-claim-${esc(claim.id)}" name="text" maxlength="${EVIDENCE_CLAIM_MAX}">${esc(claim.text)}</textarea>
          </label>
          <p class="field-error" data-evidence-claim-edit-error hidden>Add a short claim before saving.</p>
          <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="evidence-claim-save-${esc(claim.id)}" style="margin-top:12px">Save claim</button>
        </form>
      </details>
      <h3 style="margin-top:16px">Sources</h3>
      <div class="item-list evidence-source-list" style="margin-top:8px">${claim.sources.map((source) => evidenceSourceHTML(source)).join('')}</div>
      <details class="skincare-product-edit" style="margin-top:12px">
        <summary>Add another source</summary>
        <form data-form="evidence-source-add" data-id="${esc(claim.id)}" novalidate style="margin-top:12px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Source name</span>
            <input id="evidence-add-source-name-${esc(claim.id)}" name="name" type="text" maxlength="${EVIDENCE_SOURCE_NAME_MAX}" placeholder="e.g. Textbook chapter or article" autocomplete="off">
          </label>
          <label class="field">
            <span class="field-label">Plain notes</span>
            <textarea id="evidence-add-source-note-${esc(claim.id)}" name="note" maxlength="${EVIDENCE_SOURCE_NOTE_MAX}" placeholder="What does this source say, in your own words?"></textarea>
          </label>
          <p class="field-error" data-evidence-source-add-error hidden>Add a source name and plain note before saving.</p>
          <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="evidence-source-add-${esc(claim.id)}" style="margin-top:12px">Add source</button>
        </form>
      </details>
      <h3 style="margin-top:16px">Evidence-quality checklist</h3>
      <p class="field-help">Tick each question once you have considered it for this claim. Every question is independent and there is no score. <span id="evidence-check-count-${esc(claim.id)}">${checked} of ${EVIDENCE_CHECKLIST.length} considered</span>.</p>
      <div class="stack" style="gap:8px">
        ${EVIDENCE_CHECKLIST.map((item) => `<label class="check-row" style="margin-top:0;align-items:flex-start">
          <input id="evidence-check-${esc(claim.id)}-${esc(item.key)}" type="checkbox" data-evidence-check data-id="${esc(claim.id)}" data-key="${esc(item.key)}" data-focus-key="evidence-check-${esc(claim.id)}-${esc(item.key)}"${claim.checklist[item.key] ? ' checked' : ''}>
          <span><strong>${esc(item.label)}:</strong> ${esc(item.question)}</span>
        </label>`).join('')}
      </div>
      <div class="btn-row" style="margin-top:12px">
        <button class="btn btn-text" type="button" data-action="evidence-claim-remove" data-id="${esc(claim.id)}" data-focus-key="evidence-claim-remove-${esc(claim.id)}" aria-label="Delete claim ${esc(claim.text)}">Delete claim</button>
      </div>
    </article>`;
  }

  function evidenceBoardHTML() {
    const claims = evidence.claims;
    return `<section class="card" id="evidence-board" aria-labelledby="evidence-board-heading">
        <div class="section-head"><h2 id="evidence-board-heading">Claim-and-source comparison board</h2><span class="pill">${claims.length} ${claims.length === 1 ? 'claim' : 'claims'}</span></div>
        <p class="lede">Write a short claim in your own words, then record at least two sources with plain notes about what each one says. Each source is edited separately so you can compare them side by side.</p>
        <form data-form="evidence-claim" novalidate class="stack" style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Short claim</span>
            <textarea id="evidence-claim-text" name="text" maxlength="${EVIDENCE_CLAIM_MAX}" placeholder="e.g. A claim about facial growth seen online."></textarea>
          </label>
          <fieldset class="subfield">
            <legend class="field-label">Source 1</legend>
            <label class="field" style="margin-top:8px">
              <span class="field-label">Source name</span>
              <input id="evidence-source-1-name" name="source1Name" type="text" maxlength="${EVIDENCE_SOURCE_NAME_MAX}" placeholder="e.g. Clinic blog post" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Plain notes</span>
              <textarea id="evidence-source-1-note" name="source1Note" maxlength="${EVIDENCE_SOURCE_NOTE_MAX}" placeholder="What does this source say? Note what it offers as evidence."></textarea>
            </label>
          </fieldset>
          <fieldset class="subfield">
            <legend class="field-label">Source 2</legend>
            <label class="field" style="margin-top:8px">
              <span class="field-label">Source name</span>
              <input id="evidence-source-2-name" name="source2Name" type="text" maxlength="${EVIDENCE_SOURCE_NAME_MAX}" placeholder="e.g. Textbook or review" autocomplete="off">
            </label>
            <label class="field">
              <span class="field-label">Plain notes</span>
              <textarea id="evidence-source-2-note" name="source2Note" maxlength="${EVIDENCE_SOURCE_NOTE_MAX}" placeholder="What does this source say? Note where it agrees or differs."></textarea>
            </label>
          </fieldset>
          <p class="field-error" id="evidence-claim-error" hidden>Add a short claim and at least two sources, each with a name and plain note before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="evidence-claim-add" style="margin-top:8px">Save claim and sources</button>
        </form>
        ${claims.length
          ? `<div class="item-list">${claims.map((claim) => evidenceClaimCardHTML(claim)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No claims saved yet. Add a short claim and two sources above to start the comparison.</p>'}
      </section>`;
  }

  function evidenceQuestionCard(question) {
    const pillClass = question.status === 'answered' ? ' pill-ok' : (question.status === 'asked' ? ' pill-warn' : '');
    return `<article class="item evidence-question" data-question-id="${esc(question.id)}">
      <div class="item-body">
        <div class="section-head"><p class="item-date">${esc(evidenceProfessionalLabel(question.professional))}</p><span class="pill${pillClass}">${esc(evidenceStatusLabel(question.status))}</span></div>
        <p class="item-text"><strong>${esc(question.text)}</strong></p>
        ${question.note ? `<p class="item-text">${esc(question.note)}</p>` : ''}
        <label class="field" style="margin-top:12px">
          <span class="field-label">Status</span>
          <select data-evidence-question-status data-id="${esc(question.id)}">
            ${EVIDENCE_QUESTION_STATUSES.map((status) => `<option value="${esc(status.value)}"${status.value === question.status ? ' selected' : ''}>${esc(status.label)}</option>`).join('')}
          </select>
        </label>
        <details class="skincare-product-edit">
          <summary>Edit question</summary>
          <form data-form="evidence-question-edit" data-id="${esc(question.id)}" novalidate style="margin-top:12px">
            <label class="field" style="margin-top:0">
              <span class="field-label">Question</span>
              <textarea id="evidence-edit-question-${esc(question.id)}" name="text" maxlength="${EVIDENCE_QUESTION_MAX}">${esc(question.text)}</textarea>
            </label>
            <label class="field">
              <span class="field-label">Who to ask</span>
              <select id="evidence-edit-professional-${esc(question.id)}" name="professional">
                ${EVIDENCE_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}"${person.value === question.professional ? ' selected' : ''}>${esc(person.label)}</option>`).join('')}
              </select>
            </label>
            <label class="field">
              <span class="field-label">General context (optional)</span>
              <textarea id="evidence-edit-question-note-${esc(question.id)}" name="note" maxlength="${EVIDENCE_QUESTION_NOTE_MAX}">${esc(question.note)}</textarea>
            </label>
            <p class="field-error" data-evidence-edit-error hidden>Add a question before saving.</p>
            <button class="btn btn-secondary btn-sm" type="submit" data-focus-key="evidence-question-save-${esc(question.id)}" style="margin-top:12px">Save question</button>
          </form>
        </details>
      </div>
      <button class="btn btn-text" type="button" data-action="evidence-question-remove" data-id="${esc(question.id)}" data-focus-key="evidence-question-${esc(question.id)}" aria-label="Delete question">Delete</button>
    </article>`;
  }

  function evidenceQuestionsHTML() {
    const questions = evidence.questions;
    const open = questions.filter((entry) => entry.status === 'open').length;
    return `<section class="card" id="evidence-questions">
        <div class="section-head"><h2>Questions for a qualified professional</h2><span class="pill">${open} open</span></div>
        <p class="lede">Keep general questions to ask a GP, dentist or orthodontist, physiotherapist, specialist clinician or pharmacist at your next visit. This list stores questions only — it does not answer them or give health advice.</p>
        <form data-form="evidence-question" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">Your question</span>
            <textarea id="evidence-question-text" name="text" maxlength="${EVIDENCE_QUESTION_MAX}" placeholder="e.g. How is this kind of claim studied, and what would a professional look for?"></textarea>
          </label>
          <label class="field">
            <span class="field-label">Who to ask</span>
            <select id="evidence-question-professional" name="professional">
              ${EVIDENCE_PROFESSIONALS.map((person) => `<option value="${esc(person.value)}">${esc(person.label)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span class="field-label">General context (optional)</span>
            <textarea id="evidence-question-note" name="note" maxlength="${EVIDENCE_QUESTION_NOTE_MAX}" placeholder="e.g. I am trying to understand how to weigh sources, not asking for advice."></textarea>
          </label>
          <p class="field-error" id="evidence-question-error" hidden>Add a question before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="evidence-question-add" style="margin-top:16px">Add question</button>
        </form>
        ${questions.length
          ? `<div class="item-list">${questions.map((question) => evidenceQuestionCard(question)).join('')}</div>`
          : '<p class="lede" style="margin-top:16px">No questions saved yet. Add one above before your next appointment.</p>'}
      </section>`;
  }

  function evidenceChecklistGuideHTML() {
    return `<section class="card" id="evidence-checklist-guide" aria-labelledby="evidence-checklist-guide-heading">
        <div class="section-head"><h2 id="evidence-checklist-guide-heading">Evidence-quality checklist</h2><span class="pill">${EVIDENCE_CHECKLIST.length} questions</span></div>
        <p class="lede">Ticking starts once a claim is saved: each saved claim gets its own independent checklist, and there is no score.</p>
        <div class="badge-list">
          ${EVIDENCE_CHECKLIST.map((item) => `<span class="badge">${esc(item.label)}</span>`).join('')}
        </div>
      </section>`;
  }

  function evidenceToolkitHTML() {
    return `<section id="evidence-toolkit" class="stack-lg" aria-labelledby="evidence-heading">
      <section class="card">
        <p class="meta">Class 14 · Debunking Thumbpulling and palate expanders</p>
        <h2 id="evidence-heading" style="margin-top:8px">Debunking Thumbpulling and palate expanders toolkit</h2>
        <p class="lede"><strong>Claim and evidence worksheet.</strong> A private worksheet for comparing a short claim with what its sources say. Record at least two sources with plain notes, work through independent evidence-quality questions and keep a list of questions for a qualified professional. It records your notes only and does not decide whether a claim is true.</p>
        <p class="field-help">Saved in this browser only. No account, network call, AI service or external page is loaded. Your existing goals, photos and progress stay where they are.</p>
        <p class="fineprint">A study and note-taking worksheet, not medical advice. If a health question matters to you, ask a qualified professional.</p>
      </section>
      ${evidenceChecklistGuideHTML()}
      ${evidenceBoardHTML()}
      ${evidenceQuestionsHTML()}
    </section>`;
  }

  function evidenceError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function findEvidenceClaimForSource(sourceId) {
    return evidence.claims.find((claim) => claim.sources.some((source) => source.id === sourceId)) || null;
  }

  function saveEvidenceClaim() {
    const textEl = $('#evidence-claim-text');
    const s1NameEl = $('#evidence-source-1-name');
    const s1NoteEl = $('#evidence-source-1-note');
    const s2NameEl = $('#evidence-source-2-name');
    const s2NoteEl = $('#evidence-source-2-note');
    const error = $('#evidence-claim-error');
    const text = textEl ? clampEvidenceText(textEl.value, EVIDENCE_CLAIM_MAX).trim() : '';
    const s1Name = s1NameEl ? clampEvidenceText(s1NameEl.value, EVIDENCE_SOURCE_NAME_MAX).trim() : '';
    const s1Note = s1NoteEl ? clampEvidenceText(s1NoteEl.value, EVIDENCE_SOURCE_NOTE_MAX).trim() : '';
    const s2Name = s2NameEl ? clampEvidenceText(s2NameEl.value, EVIDENCE_SOURCE_NAME_MAX).trim() : '';
    const s2Note = s2NoteEl ? clampEvidenceText(s2NoteEl.value, EVIDENCE_SOURCE_NOTE_MAX).trim() : '';
    if (!text || !s1Name || !s1Note || !s2Name || !s2Note) {
      evidenceError(error, 'Add a short claim and at least two sources, each with a name and plain note before saving.');
      if (!text && textEl) textEl.focus();
      else if (!s1Name && s1NameEl) s1NameEl.focus();
      else if (!s1Note && s1NoteEl) s1NoteEl.focus();
      else if (!s2Name && s2NameEl) s2NameEl.focus();
      else if (s2NoteEl) s2NoteEl.focus();
      return;
    }
    if (evidenceScopeIssue(`${text} ${s1Name} ${s1Note} ${s2Name} ${s2Note}`)) {
      evidenceError(error, EVIDENCE_SCOPE_MESSAGE);
      if (textEl) textEl.focus();
      return;
    }
    evidence.claims.push({
      id: uid('evidence-claim'),
      text,
      sources: [
        { id: uid('evidence-source'), name: s1Name, note: s1Note },
        { id: uid('evidence-source'), name: s2Name, note: s2Note },
      ],
      checklist: defaultEvidenceChecklist(),
      createdAt: new Date().toISOString(),
      updatedAt: '',
    });
    saveEvidence();
    renderCurrent();
    toast('Claim and sources saved in this browser.');
  }

  function updateEvidenceClaim(form) {
    const claim = evidence.claims.find((entry) => entry.id === form.dataset.id);
    if (!claim) return;
    const field = form.elements.namedItem('text');
    const text = field ? clampEvidenceText(field.value, EVIDENCE_CLAIM_MAX).trim() : '';
    const error = form.querySelector('[data-evidence-claim-edit-error]');
    if (!text) {
      evidenceError(error, 'Add a short claim before saving.');
      if (field) field.focus();
      return;
    }
    if (evidenceScopeIssue(text)) {
      evidenceError(error, EVIDENCE_SCOPE_MESSAGE);
      if (field) field.focus();
      return;
    }
    claim.text = text;
    claim.updatedAt = new Date().toISOString();
    saveEvidence();
    renderCurrent();
    toast('Claim updated.');
  }

  function addEvidenceSource(form) {
    const claim = evidence.claims.find((entry) => entry.id === form.dataset.id);
    if (!claim) return;
    const nameField = form.elements.namedItem('name');
    const noteField = form.elements.namedItem('note');
    const error = form.querySelector('[data-evidence-source-add-error]');
    const name = nameField ? clampEvidenceText(nameField.value, EVIDENCE_SOURCE_NAME_MAX).trim() : '';
    const note = noteField ? clampEvidenceText(noteField.value, EVIDENCE_SOURCE_NOTE_MAX).trim() : '';
    if (!name || !note) {
      evidenceError(error, 'Add a source name and plain note before saving.');
      if (!name && nameField) nameField.focus();
      else if (noteField) noteField.focus();
      return;
    }
    if (evidenceScopeIssue(`${name} ${note}`)) {
      evidenceError(error, EVIDENCE_SCOPE_MESSAGE);
      if (noteField) noteField.focus();
      return;
    }
    claim.sources.push({ id: uid('evidence-source'), name, note });
    claim.updatedAt = new Date().toISOString();
    saveEvidence();
    renderCurrent();
    toast('Source added to this claim.');
  }

  function updateEvidenceSource(form) {
    const sourceId = form.dataset.id;
    const claim = findEvidenceClaimForSource(sourceId);
    if (!claim) return;
    const source = claim.sources.find((entry) => entry.id === sourceId);
    if (!source) return;
    const nameField = form.elements.namedItem('name');
    const noteField = form.elements.namedItem('note');
    const error = form.querySelector('[data-evidence-source-edit-error]');
    const name = nameField ? clampEvidenceText(nameField.value, EVIDENCE_SOURCE_NAME_MAX).trim() : '';
    const note = noteField ? clampEvidenceText(noteField.value, EVIDENCE_SOURCE_NOTE_MAX).trim() : '';
    if (!name || !note) {
      evidenceError(error, 'Add a source name and plain note before saving.');
      if (!name && nameField) nameField.focus();
      else if (noteField) noteField.focus();
      return;
    }
    if (evidenceScopeIssue(`${name} ${note}`)) {
      evidenceError(error, EVIDENCE_SCOPE_MESSAGE);
      if (noteField) noteField.focus();
      return;
    }
    source.name = name;
    source.note = note;
    claim.updatedAt = new Date().toISOString();
    saveEvidence();
    renderCurrent();
    toast('Source updated.');
  }

  function removeEvidenceSource(sourceId) {
    const claim = findEvidenceClaimForSource(sourceId);
    if (!claim) return;
    if (claim.sources.length <= 2) {
      toast('A claim keeps at least two sources. Delete the claim to remove it.');
      return;
    }
    claim.sources = claim.sources.filter((entry) => entry.id !== sourceId);
    claim.updatedAt = new Date().toISOString();
    saveEvidence();
    renderCurrent();
    toast('Source deleted.');
  }

  function removeEvidenceClaim(id) {
    evidence.claims = evidence.claims.filter((entry) => entry.id !== id);
    saveEvidence();
    renderCurrent();
    toast('Claim and its sources deleted.');
  }

  function toggleEvidenceCheck(box) {
    const claim = evidence.claims.find((entry) => entry.id === box.dataset.id);
    if (!claim) return;
    const key = box.dataset.key;
    if (!EVIDENCE_CHECKLIST.some((item) => item.key === key)) return;
    claim.checklist[key] = box.checked === true;
    claim.updatedAt = new Date().toISOString();
    saveEvidence();
    const count = $(`#evidence-check-count-${claim.id}`);
    if (count) count.textContent = `${evidenceCheckedCount(claim)} of ${EVIDENCE_CHECKLIST.length} considered`;
    toast(box.checked ? 'Evidence-quality question marked as considered.' : 'Evidence-quality question cleared.');
  }

  function saveEvidenceQuestion() {
    const textEl = $('#evidence-question-text');
    const professionalEl = $('#evidence-question-professional');
    const noteEl = $('#evidence-question-note');
    const error = $('#evidence-question-error');
    const text = textEl ? clampEvidenceText(textEl.value, EVIDENCE_QUESTION_MAX).trim() : '';
    const note = noteEl ? clampEvidenceText(noteEl.value, EVIDENCE_QUESTION_NOTE_MAX).trim() : '';
    if (!text) {
      evidenceError(error, 'Add a question before saving.');
      if (textEl) textEl.focus();
      return;
    }
    if (evidenceScopeIssue(`${text} ${note}`)) {
      evidenceError(error, EVIDENCE_SCOPE_MESSAGE);
      if (textEl) textEl.focus();
      return;
    }
    evidence.questions.push({
      id: uid('evidence-question'),
      text,
      professional: professionalEl && EVIDENCE_PROFESSIONALS.some((person) => person.value === professionalEl.value) ? professionalEl.value : 'gp',
      note,
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    saveEvidence();
    renderCurrent();
    toast('Question saved in this browser.');
  }

  function updateEvidenceQuestion(form) {
    const question = evidence.questions.find((entry) => entry.id === form.dataset.id);
    if (!question) return;
    const textField = form.elements.namedItem('text');
    const professionalField = form.elements.namedItem('professional');
    const noteField = form.elements.namedItem('note');
    const text = textField ? clampEvidenceText(textField.value, EVIDENCE_QUESTION_MAX).trim() : '';
    const note = noteField ? clampEvidenceText(noteField.value, EVIDENCE_QUESTION_NOTE_MAX).trim() : '';
    const error = form.querySelector('[data-evidence-edit-error]');
    if (!text) {
      evidenceError(error, 'Add a question before saving.');
      if (textField) textField.focus();
      return;
    }
    if (evidenceScopeIssue(`${text} ${note}`)) {
      evidenceError(error, EVIDENCE_SCOPE_MESSAGE);
      if (textField) textField.focus();
      return;
    }
    question.text = text;
    question.professional = professionalField && EVIDENCE_PROFESSIONALS.some((person) => person.value === professionalField.value) ? professionalField.value : 'gp';
    question.note = note;
    saveEvidence();
    renderCurrent();
    toast('Question updated.');
  }

  function setEvidenceQuestionStatus(select) {
    const question = evidence.questions.find((entry) => entry.id === select.dataset.id);
    if (!question) return;
    question.status = EVIDENCE_QUESTION_STATUSES.some((status) => status.value === select.value) ? select.value : 'open';
    saveEvidence();
    renderCurrent();
    toast('Question status saved.');
  }

  function removeEvidenceQuestion(id) {
    evidence.questions = evidence.questions.filter((entry) => entry.id !== id);
    saveEvidence();
    renderCurrent();
    toast('Question deleted.');
  }

  /* ---------- Products ---------- */

  function renderProducts() {
    const host = $('#products-content');
    if (!host) return;
    const under18 = isUnder18();
    const budget = state.setup.noCost ? 'No-cost only'
      : (state.setup.budget !== '' ? `NZD ${esc(state.setup.budget)}/month` : 'No budget set');
    const city = state.setup.city ? esc(state.setup.city) : 'No city set';
    host.innerHTML = `<div class="stack-lg">
      <button class="btn btn-text back-link" data-action="back-plan">← Back to plan</button>
      <section class="card">
        <p class="meta">Honest state</p>
        <h2 style="margin-top:8px">Product search is not connected in this demo.</h2>
        <p class="lede">No live results, prices or retailer links are shown. This demo runs no search, so it cannot honestly label any price or result.</p>
        <div class="badge-list">
          <span class="badge">Budget: ${budget}</span>
          <span class="badge">City: ${city}</span>
        </div>
        <p class="field-help">No affiliate links are used. Nothing on this screen is a live product result.</p>
      </section>
      ${under18 ? `<section class="card card-danger">
        <h2>Restricted under 18</h2>
        <p class="lede">Product suggestions for cosmetic or diet goals are off in under-18 mode. Ask a trusted adult or pharmacist about products.</p>
      </section>` : ''}
      ${under18 ? '' : `<section class="card">
        <h2>What the live product would do</h2>
        <ul class="stack" style="gap:8px;margin-top:12px;padding-left:24px">
          <li>Find up to 3 real products per action at New Zealand retailers near the saved city.</li>
          <li>Show name, retailer, link, price and retrieval date — with “price unverified” when no price was retrieved.</li>
          <li>Always include the cheapest option and a no-cost alternative.</li>
          <li>Use no affiliate links and never invent a product or link.</li>
        </ul>
      </section>
      <section class="card">
        <h2>No-cost alternatives</h2>
        <p class="lede">General ideas, not medical or product advice.</p>
        <ul class="stack" style="gap:8px;margin-top:12px;padding-left:24px">
          <li>Use a clean, soft towel and lukewarm water; no purchase needed.</li>
          <li>Keep combs and brushes clean, and replace worn ones only when you choose.</li>
          <li>Use an existing sunscreen you already tolerate; ask a pharmacist about budget options.</li>
          <li>A shoulders-back posture reset and a ten-minute walk cost nothing.</li>
        </ul>
      </section>`}
      <section class="card">
        <h2>Medical concerns</h2>
        <p class="lede">If skin is painful, hot, spreading, bleeding, or a mole is changing, see a pharmacist or GP. No product on this page would replace that advice.</p>
      </section>
      <p class="fineprint">This screen proves honesty about missing integrations. It does not prove real product retrieval.</p>
    </div>`;
  }

  /* ---------- Progress ---------- */

  function chartData() {
    const thisMonday = mondayOf(todayISO());
    const weeks = [];
    for (let i = 3; i >= 0; i -= 1) {
      const start = addDaysISO(thisMonday, -7 * i);
      const end = addDaysISO(start, 6);
      const days = Object.keys(state.completions).filter((d) => d >= start && d <= end && hasCompletionDate(d)).length;
      weeks.push({ start, end, days, current: i === 0 });
    }
    return weeks;
  }

  function renderProgress() {
    const host = $('#progress-content');
    if (!host) return;
    const weeks = chartData();
    const total = weeks.reduce((sum, w) => sum + w.days, 0);
    const last7 = savedDateCount(7);
    const streak = currentStreak();
    const checkins = state.checkins.slice().sort((a, b) => (a.date < b.date ? 1 : -1));

    host.innerHTML = `<div class="stack-lg">
      <section>
        <h2>From saved dates</h2>
        <p class="lede">Only real saves count. The chart has no invented history and no score.</p>
      </section>
      ${state.sampleProfile ? `<p class="pill pill-warn" style="align-self:flex-start">Sample profile</p>
      <section class="card card-soft">
        <p><strong>This profile was loaded as a labelled sample.</strong> The chart is still empty because no completion dates were invented. The check-in further down this page is tagged Sample.</p>
      </section>` : ''}

      <section class="card">
        <div class="section-head"><h2>Last 4 weeks</h2><span class="pill">${last7} day${last7 === 1 ? '' : 's'} saved</span></div>
        <div class="chart" role="img" aria-label="${esc(chartAria(weeks))}">
          ${weeks.map((w) => `<div class="chart-col${w.days === 0 ? ' is-empty' : ''}">
            <span class="chart-value">${w.days}</span>
            <div class="chart-bar-track"><div class="chart-bar" style="height:${Math.min(100, (w.days / 7) * 100)}%"></div></div>
            <span class="chart-label">${w.current ? 'This wk' : esc(formatShort(w.start))}</span>
          </div>`).join('')}
        </div>
        <p class="lede" id="chart-summary">${esc(summaryText(total, last7, streak))}</p>
        <p class="field-help">Bar = days with at least one saved action, out of 7. The number sits above each column.</p>
      </section>

      <section class="card">
        <h2 id="checkin-heading" tabindex="-1">Weekly check-in</h2>
        <p class="lede">What you did and how it felt. Stored in this browser only.</p>
        <form data-form="checkin" novalidate style="margin-top:16px">
          <label class="field" style="margin-top:0">
            <span class="field-label">What did you do?</span>
            <textarea id="checkin-did" name="did" maxlength="500" placeholder="e.g. Cleanse and moisturise three nights"></textarea>
          </label>
          <label class="field">
            <span class="field-label">How did it feel?</span>
            <textarea id="checkin-felt" name="felt" maxlength="500" placeholder="e.g. Simpler than expected"></textarea>
          </label>
          <p class="field-error" id="checkin-error" hidden>Add a note about what you did or how it felt before saving.</p>
          <button class="btn btn-primary btn-block" type="submit" data-focus-key="checkin-save" style="margin-top:16px">Save check-in</button>
        </form>
        <div class="card-soft" style="margin-top:16px">
          <p><strong>Optional private photo: off in this demo.</strong> No real photos are requested, uploaded or stored. Delete any check-in below at any time.</p>
        </div>
      </section>

      <section class="card">
        <div class="section-head"><h2>Saved check-ins</h2><span class="pill">${checkins.length}</span></div>
        ${checkins.length ? `<div class="item-list">${checkins.map(checkinItem).join('')}</div>`
          : '<p class="lede">Nothing saved yet. A check-in appears here only after you save it.</p>'}
        <button class="btn btn-secondary btn-block" data-action="export-notes" data-focus-key="export-notes" style="margin-top:16px">Export check-in notes</button>
      </section>

      <p class="fineprint">Progress is a record of saved dates, not proof of health, appearance or habit change.</p>
    </div>`;
    const heading = $('#checkin-heading');
    if (heading) heading.removeAttribute('tabindex');
  }

  function chartAria(weeks) {
    return 'Days with a saved action: ' + weeks.map((w) => `${w.current ? 'this week' : 'week of ' + formatShort(w.start)}: ${w.days}`).join('; ') + '.';
  }

  function summaryText(total, last7, streak) {
    if (total === 0) return 'No saved dates in the last 4 weeks. Mark one action done on Today and the first honest bar appears.';
    const bits = [`${total} saved day${total === 1 ? '' : 's'} across the last 4 weeks.`];
    bits.push(`${last7} in the last 7 days.`);
    bits.push(streak > 0 ? `Current streak: ${streak} day${streak === 1 ? '' : 's'}, from saved dates only.` : 'No current streak; a missed day is recoverable, not a failure.');
    return bits.join(' ');
  }

  function checkinItem(c) {
    return `<div class="item">
      <div class="item-body">
        <p class="item-date">${esc(formatLong(c.date))}${c.sample ? ' <span class="pill pill-warn">Sample</span>' : ''}</p>
        ${c.did ? `<p class="item-text"><strong>Did:</strong> ${esc(c.did)}</p>` : ''}
        ${c.felt ? `<p class="item-text"><strong>Felt:</strong> ${esc(c.felt)}</p>` : ''}
      </div>
      <button class="btn btn-text" data-action="delete-checkin" data-id="${esc(c.id)}" aria-label="Delete check-in from ${esc(formatLong(c.date))}">Delete</button>
    </div>`;
  }

  function saveCheckin(form) {
    const did = $('#checkin-did') ? $('#checkin-did').value.trim() : '';
    const felt = $('#checkin-felt') ? $('#checkin-felt').value.trim() : '';
    const error = $('#checkin-error');
    if (!did && !felt) {
      if (error) error.hidden = false;
      const field = $('#checkin-did');
      if (field) field.focus();
      return;
    }
    state.checkins.push({ id: uid('checkin'), date: todayISO(), did, felt });
    save();
    renderCurrent();
    toast('Check-in saved in this browser.');
  }

  function loadSampleProfile() {
    const now = new Date().toISOString();
    const actions = SAMPLE_FOCUS.slice(0, 3).map((f, i) => ({
      id: uid('action'),
      title: f.actionShort,
      why: `${f.name}: ${f.why}`,
      day: ['Mon', 'Wed', 'Fri'][i] || 'Mon',
      status: 'active',
    }));
    state.sampleProfile = true;
    state.setup = {
      ...defaultState().setup,
      completed: true,
      step: 4,
      ageBand: '18+',
      priorities: ['skin', 'hair', 'posture'],
      budget: '60',
      noCost: false,
      city: 'Wellington',
      minutes: 10,
      bestTime: 'evening',
      timezone: state.setup.timezone || detectTimezone(),
    };
    state.settings = { units: 'metric', aiConsent: false };
    state.face = {
      results: SAMPLE_FOCUS.map((f) => ({ ...f })),
      samplePhoto: true,
      analysedAt: now,
      skippedAt: null,
    };
    state.plan = { status: 'confirmed', actions, createdAt: now, confirmedAt: now };
    state.completions = {};
    state.checkins = [{
      id: uid('checkin'),
      date: todayISO(),
      did: 'Sample entry: cleansed and moisturised, twice.',
      felt: 'Sample entry: simple enough to repeat.',
      sample: true,
    }];
    save();
    showView('today');
    applyDeepLink();
    toast('Sample profile loaded. Every entry is fictional and labelled.');
  }

  /* ---------- Guide ---------- */

  function guideContext() {
    const s = state.setup;
    const priorities = s.priorities.map((p) => PRIORITY_LABELS[p] || p).join(', ');
    const savedDates = Object.keys(state.completions).filter(hasCompletionDate).length;
    return {
      age: FOCUS_TIME[s.ageBand] || 'unknown',
      priorities: priorities || 'none saved',
      savedDates,
      checkins: state.checkins.length,
      active: activeActions().length,
      draft: state.plan.status === 'draft',
    };
  }

  function guideAnswer(id) {
    const c = guideContext();
    const footer = '<p class="fineprint">No external sources are cited in this offline demo. General education only — not medical advice.</p>';
    if (id === 'missed') {
      return `<h3 tabindex="-1">Missed days don’t erase saved ones</h3>
        <p>Nothing is broken. Streaks are a count of dates you actually saved; missing a day does not subtract anything or reset your plan.</p>
        <p>Your local state: ${c.savedDates} saved date${c.savedDates === 1 ? '' : 's'}, ${c.active} active action${c.active === 1 ? '' : 's'}, ${c.checkins} check-in${c.checkins === 1 ? '' : 's'}.</p>
        <p>Pick the smallest action and do it once today. If the week is too big, edit the plan down to one action — that still counts.</p>${footer}`;
    }
    if (id === 'face') {
      return `<h3 tabindex="-1">Fixable appearance only</h3>
        <p>The live Face Check would comment only on skin, hair, brows, grooming, beard, style and posture. Wording would be hedged for lighting and camera angle.</p>
        <p>It would not give an attractiveness score, rank, golden-ratio comparison or diagnosis. Where a professional should look, it should say so: pharmacist, GP, dermatologist or barber.</p>
        <p>This demo shows a fixed sample, clearly labelled. No model is connected here.</p>${footer}`;
    }
    if (id === 'products') {
      return `<h3 tabindex="-1">Products are not connected here</h3>
        <p>The demo deliberately shows no products, prices or links. Inventing a retailer result would be worse than an empty state.</p>
        <p>The live intent is up to 3 real products per action, from NZ retailers near your saved city, within budget, with name, retailer, link, price and retrieval date. If no price was retrieved it must say “price unverified”. The cheapest option and a no-cost alternative always appear, with no affiliate links.</p>${footer}`;
    }
    if (id === 'data') {
      if (CLOUD_CONFIGURED) {
        return `<h3 tabindex="-1">Browser-local, with optional account sync</h3>
        <p>Demo mode stores data only in this browser via localStorage. If you sign in, a copy of the same data is saved to your Supabase project so you can return on another device.</p>
        <p>Signing out removes the local copy; the cloud row stays until you replace or delete it. There are no analytics, photo uploads or live model calls in either mode.</p>${footer}`;
      }
      return `<h3 tabindex="-1">Browser-local, no account</h3>
        <p>Demo data is stored only in this browser via localStorage. There is no account, email sign-in, server, analytics, photo upload or live model.</p>
        <p>Export or delete it in Settings, or clear this site’s data in the browser. This demo cannot demonstrate account isolation because it has no accounts. Do not enter real personal or health information.</p>${footer}`;
    }
    if (id === 'professional') {
      return `<h3 tabindex="-1">When to ask a person</h3>
        <p>See a pharmacist or GP for skin that is painful, hot, spreading, bleeding or changing, for patchy hair loss, or if appearance worry is affecting sleep, mood or daily life. A dermatologist can help with persistent skin problems; a barber with cut and grooming shape; a physiotherapist with posture that hurts.</p>
        <p>This app must not advise on medication, hormones, surgery, extreme diets or unsafe facial techniques. If you are in crisis, contact local emergency services or a crisis line.</p>${footer}`;
    }
    return `<h3 tabindex="-1">Under-18 mode</h3>
      <p>Under-18 mode turns Face Check off and restricts cosmetic or diet advice. The demo plan keeps to sleep, posture, fitness, confidence and grooming basics.</p>
      <p>For product or skin questions, ask a trusted adult, pharmacist or GP. No photo is requested and no product suggestions are shown.</p>${footer}`;
  }

  function renderGuide() {
    const host = $('#guide-content');
    if (!host) return;
    const c = guideContext();
    host.innerHTML = `<div class="stack-lg">
      <section>
        <h2>Offline answers</h2>
        <p class="lede">Built-in guidance. This is not an AI chat: no messages are sent, no model is connected, and no chat history is stored.</p>
      </section>
      <section class="card card-soft">
        <p class="meta">Context used</p>
        <p style="margin-top:8px">Age band: ${esc(c.age)} · Priorities: ${esc(c.priorities)} · Saved dates: ${c.savedDates} · Check-ins: ${c.checkins}</p>
        <p class="field-help">Only the demo state already saved in this browser. Nothing is shared with a model or server.</p>
      </section>
      <section>
        <h2 style="margin-bottom:12px">Common questions</h2>
        <div class="guide-questions" id="guide-questions">
          ${GUIDE_QUESTIONS.map((q) => `<button class="btn guide-q" type="button" data-action="guide-q" data-id="${q.id}" aria-pressed="${guideSelection === q.id}">
            <span>${esc(q.q)}</span><span class="guide-mark" aria-hidden="true">${guideSelection === q.id ? '−' : '+'}</span>
          </button>${guideSelection === q.id ? `<div class="card guide-answer" id="guide-answer" aria-live="polite">${guideAnswer(q.id)}</div>` : ''}`).join('')}
        </div>
      </section>
      <p class="fineprint">General education only. For skin symptoms, medication, hormones, surgery or distress about appearance, speak to a qualified professional. Not a substitute for medical care.</p>
    </div>`;
  }

  function chooseGuide(id) {
    guideSelection = id;
    renderGuide();
    const heading = $('#guide-answer h3');
    if (heading) heading.focus({ preventScroll: false });
  }

  /* ---------- Settings ---------- */

  function renderSettings() {
    const host = $('#settings-content');
    if (!host) return;
    const tz = state.setup.timezone || detectTimezone();
    host.innerHTML = `<div class="stack-lg">
      <button class="btn btn-text back-link" data-action="back-today">← Back to today</button>

      <section class="card">
        <h2>Profile</h2>
        <label class="field" style="margin-top:16px">
          <span class="field-label">Timezone</span>
          <input id="settings-timezone" type="text" maxlength="60" value="${esc(tz)}" spellcheck="false" autocomplete="off">
        </label>
        <p class="field-help">Used for Today and Progress dates. Example: Pacific/Auckland.</p>
        <label class="field">
          <span class="field-label">Units</span>
          <select id="settings-units">
            <option value="metric"${state.settings.units === 'metric' ? ' selected' : ''}>Metric</option>
            <option value="imperial"${state.settings.units === 'imperial' ? ' selected' : ''}>Imperial</option>
          </select>
        </label>
        <p class="field-help">Units are a stored preference in the demo; no measurements use them yet.</p>
        <label class="check-row" style="margin-top:16px">
          <input type="checkbox" id="settings-ai-consent"${state.settings.aiConsent ? ' checked' : ''}>
          <span>AI analysis consent (live product only)</span>
        </label>
        <p class="field-help">The demo never sends a photo or calls a model, so this switch changes nothing here. The live product would need explicit consent each time.</p>
        <button class="btn btn-secondary btn-block" data-action="open-setup" data-focus-key="settings-setup" style="margin-top:16px">Review setup answers</button>
      </section>

      <section class="card">
        <h2>Privacy, plainly</h2>
        <ul class="stack" style="gap:8px;margin-top:12px;padding-left:24px">
          <li>${CLOUD_CONFIGURED
            ? 'Your data lives in this browser and, while signed in, a copy syncs to your Supabase project under your user account.'
            : 'All demo data lives in this browser’s localStorage. There is no server, account, email or auth.'}</li>
          <li>${CLOUD_CONFIGURED
            ? 'Only you can read your Supabase row: row-level security limits each account to its own data. Demo mode stays local to this browser.'
            : 'Only someone using this browser profile or device can see it. Clearing site data removes it.'}</li>
          <li>No real photo, credentials or payment details are requested. The Face Check image is a synthetic illustration.</li>
          <li>${CLOUD_CONFIGURED
            ? 'Signed-in rows use per-user row-level security. Demo mode does not claim account isolation or multi-user security.'
            : 'This demo does not claim account isolation, multi-user security or live AI. Those are not built.'}</li>
          <li>${CLOUD_CONFIGURED
            ? 'Signing out removes the local copy and returns this browser to demo mode; the cloud row remains in your Supabase project.'
            : 'The demo owner cannot access your data because there is no backend. In a live workspace, an owner or admin could access workspace data as described in its policy.'}</li>
        </ul>
      </section>

      <section class="card">
        <h2>Your data</h2>
        <p class="lede">Export or delete everything this demo has stored.</p>
        <div class="stack" style="margin-top:16px">
          <button class="btn btn-secondary btn-block" data-action="export-all" data-focus-key="settings-export">Export all demo data</button>
          ${confirmDelete ? `<div class="card card-danger">
            <p><strong>Delete all demo data?</strong> This removes setup, plans, saved dates and check-ins from this browser. It cannot be undone.</p>
            <div class="btn-row" style="margin-top:12px">
              <button class="btn btn-danger" data-action="delete-all-confirm" data-focus-key="delete-confirm">Yes, delete everything</button>
              <button class="btn btn-text" data-action="delete-all-cancel">Cancel</button>
            </div>
          </div>` : `<button class="btn btn-danger btn-block" data-action="delete-all" data-focus-key="settings-delete">Delete all demo data</button>`}
        </div>
      </section>

      <section class="card">
        <h2>Demo status</h2>
        <dl class="kv">
          <div class="kv-row"><dt>Data mode</dt><dd>${CLOUD_CONFIGURED ? 'Browser-local + optional cloud copy' : 'Browser-local sample'}</dd></div>
          <div class="kv-row"><dt>Storage</dt><dd>${storageOk ? 'Available' : 'Blocked'}</dd></div>
          <div class="kv-row"><dt>Accounts / auth</dt><dd>${CLOUD_CONFIGURED ? 'Optional email sign-in' : 'Not built'}</dd></div>
          <div class="kv-row"><dt>Live AI / photo upload</dt><dd>Not connected</dd></div>
          <div class="kv-row"><dt>Product search</dt><dd>Not connected</dd></div>
          <div class="kv-row"><dt>Payments / CRM</dt><dd>None</dd></div>
        </dl>
      </section>

      <p class="fineprint">${DEMO_NOTE}</p>
    </div>`;

    const tzInput = $('#settings-timezone');
    if (tzInput) {
      tzInput.addEventListener('change', () => {
        const value = tzInput.value.trim();
        if (!validTimezone(value)) {
          toast('That timezone was not recognised. Try Pacific/Auckland.');
          tzInput.value = state.setup.timezone;
          tzInput.focus();
          return;
        }
        state.setup.timezone = value;
        save();
        toast('Timezone saved.');
        renderSettings();
      });
    }
    const units = $('#settings-units');
    if (units) {
      units.addEventListener('change', () => {
        state.settings.units = units.value;
        save();
        toast('Units preference saved.');
      });
    }
    const ai = $('#settings-ai-consent');
    if (ai) {
      ai.addEventListener('change', () => {
        state.settings.aiConsent = ai.checked;
        save();
        toast('AI consent preference saved. The demo still sends nothing.');
      });
    }
  }

  function download(filename, payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportAll() {
    download('ascension-pal-demo-data.json', {
      app: 'Ascension Pal static demo',
      exportedAt: new Date().toISOString(),
      note: 'Sample/demo data from browser localStorage. No real account, photo or payment data.',
      state,
      hygiene,
      puberty,
      pharmacology,
      endocrinology,
      charisma,
      debloating,
      evidence,
    });
    toast('Demo data export started.');
  }

  function exportNotes() {
    download('ascension-pal-demo-notes.json', {
      app: 'Ascension Pal static demo',
      exportedAt: new Date().toISOString(),
      note: 'Check-in notes and saved completion dates from this browser. Demo only.',
      checkins: state.checkins,
      completions: state.completions,
    });
    toast('Check-in notes export started.');
  }

  function deleteAllData() {
    state = defaultState();
    hygiene = defaultHygiene();
    fashion = defaultFashion();
    puberty = defaultPuberty();
    pharmacology = defaultPharmacology();
    endocrinology = defaultEndocrinology();
    charisma = defaultCharisma();
    debloating = defaultDebloating();
    evidence = defaultEvidence();
    endoFlashIndex = 0;
    endoFlashRevealed = false;
    endoTermQuery = '';
    if (storageOk) {
      try { localStorage.removeItem(KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(HYGIENE_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(FASHION_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(PUBERTY_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(PHARMACOLOGY_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(ENDOCRINOLOGY_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(CHARISMA_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(DEBLOAT_KEY); } catch (e) { /* no-op */ }
      try { localStorage.removeItem(EVIDENCE_KEY); } catch (e) { /* no-op */ }
    }
    confirmDelete = false;
    setupConsent = false;
    faceFailure = false;
    guideSelection = null;
    showView('today');
    toast('All demo data deleted from this browser.');
  }

  /* ---------- Events ---------- */

  function bindEvents() {
    document.addEventListener('click', (event) => {
      const tab = event.target.closest('.tab');
      if (tab && tab.dataset.view) {
        showView(tab.dataset.view);
        return;
      }

      const trigger = event.target.closest('[data-action]');
      if (!trigger) return;
      const action = trigger.dataset.action;
      const id = trigger.dataset.id;

      if (action === 'open-settings') showView('settings');
      else if (action === 'back-today') showView('today');
      else if (action === 'back-plan') showView('plan');
      else if (action === 'habit-edit-day' || action === 'habit-edit-week') {
        const form = $(action === 'habit-edit-day' ? '[data-form="habit-day"]' : '[data-form="habit-week"]');
        if (form) {
          selectHabitDate(form, id);
          form.elements.date.focus();
        }
      }
      else if (action === 'open-setup') {
        state.setup.step = state.setup.completed ? 1 : (Number(state.setup.step) || 1);
        save();
        showView('setup');
        syncSetupFields();
      }
      else if (action === 'go-plan') showView('plan');
      else if (action === 'go-face') showView('face');
      else if (action === 'open-hair') {
        showView('plan');
        const section = document.getElementById('hair-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-habits') focusToolkitSection('habit-dashboard');
      else if (action === 'open-diet') {
        showView('plan');
        const section = document.getElementById('diet-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-training') {
        showView('plan');
        const section = document.getElementById('training-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-skincare') {
        showView('plan');
        const section = document.getElementById('skincare-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-hygiene') {
        showView('plan');
        const section = document.getElementById('hygiene-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-fashion') {
        showView('plan');
        const section = document.getElementById('fashion-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-puberty') {
        showView('plan');
        const section = document.getElementById('puberty-toolkit');
        if (section) {
          const strip = document.getElementById('demo-strip');
          const offset = (strip ? strip.offsetHeight : 0) + 8;
          window.scrollTo(0, Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset));
          const heading = section.querySelector('h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        }
      }
      else if (action === 'open-pharmacology') focusToolkitSection('pharmacology-toolkit');
      else if (action === 'open-endocrinology') focusToolkitSection('endocrinology-toolkit');
      else if (action === 'open-charisma') focusToolkitSection('charisma-toolkit');
      else if (action === 'open-debloating') focusToolkitSection('debloating-toolkit');
      else if (action === 'open-evidence') focusToolkitSection('evidence-toolkit');
      else if (action === 'debloat-journal-remove') removeDebloatJournal(id);
      else if (action === 'debloat-day-open') {
        const form = $('[data-form="debloat-routine"]');
        if (form) {
          selectDebloatDay(form, id);
          const dateField = form.elements.namedItem('date');
          if (dateField) dateField.focus();
        }
      }
      else if (action === 'debloat-week-open') {
        const form = $('[data-form="debloat-week"]');
        if (form) {
          selectDebloatWeek(form, id);
          const dateField = form.elements.namedItem('date');
          if (dateField) dateField.focus();
        }
      }
      else if (action === 'debloat-week-remove') removeDebloatWeek(id);
      else if (action === 'evidence-claim-remove') removeEvidenceClaim(id);
      else if (action === 'evidence-source-remove') removeEvidenceSource(id);
      else if (action === 'evidence-question-remove') removeEvidenceQuestion(id);
      else if (action === 'charisma-practice-done') toggleCharismaPracticeDone(id);
      else if (action === 'charisma-practice-remove') removeCharismaPractice(id);
      else if (action === 'charisma-journal-remove') removeCharismaJournal(id);
      else if (action === 'charisma-week-open') {
        const form = $('[data-form="charisma-week"]');
        if (form) {
          selectCharismaWeek(form, id);
          const dateField = form.elements.namedItem('date');
          if (dateField) dateField.focus();
        }
      }
      else if (action === 'endo-card-reveal') {
        endoFlashRevealed = !endoFlashRevealed;
        renderCurrent();
      }
      else if (action === 'endo-card-prev') {
        if (endoFlashIndex > 0) {
          endoFlashIndex -= 1;
          endoFlashRevealed = false;
          renderCurrent();
        }
      }
      else if (action === 'endo-card-next') {
        if (endoFlashIndex < ENDOCRINOLOGY_STARTER_CARDS.length - 1) {
          endoFlashIndex += 1;
          endoFlashRevealed = false;
          renderCurrent();
        }
      }
      else if (action === 'toggle-done') toggleDone(id);
      else if (action === 'plan-confirm') confirmPlan();
      else if (action === 'plan-discard') discardPlan();
      else if (action === 'plan-build') {
        if (!state.setup.priorities.length && !state.setup.completed) { showView('setup'); }
        else buildDraftFromPriorities();
      }
      else if (action === 'plan-pause') {
        const a = state.plan.actions.find((x) => x.id === id);
        if (a) { a.status = 'paused'; save(); renderCurrent(); toast('Action paused. You can resume it any time.'); }
      }
      else if (action === 'plan-resume') {
        const a = state.plan.actions.find((x) => x.id === id);
        if (a) { a.status = 'active'; save(); renderCurrent(); toast('Action resumed.'); }
      }
      else if (action === 'plan-archive') {
        const a = state.plan.actions.find((x) => x.id === id);
        if (a) { a.status = 'archived'; save(); renderCurrent(); toast('Action archived. Its saved dates remain in Progress.'); }
      }
      else if (action === 'plan-restore') {
        const a = state.plan.actions.find((x) => x.id === id);
        if (!a) return;
        if (nonArchivedCount() >= 3) { toast('Three actions is the cap. Archive another before restoring.'); return; }
        a.status = 'active';
        save();
        renderCurrent();
        toast('Action restored.');
      }
      else if (action === 'open-products') showView('products');
      else if (action === 'face-start') runAnalysis(false);
      else if (action === 'face-skip') {
        state.face.skippedAt = new Date().toISOString();
        state.face.results = null;
        state.face.samplePhoto = false;
        save();
        renderCurrent();
        toast('Photo skipped. Nothing was stored.');
      }
      else if (action === 'face-delete') {
        state.face.results = null;
        state.face.samplePhoto = false;
        state.face.skippedAt = null;
        setupConsent = false;
        save();
        renderCurrent();
        toast('Sample photo and results deleted from this browser.');
      }
      else if (action === 'face-rerun' || action === 'face-reset') {
        state.face.results = null;
        state.face.samplePhoto = false;
        state.face.skippedAt = null;
        faceFailure = false;
        setupConsent = false;
        save();
        renderCurrent();
      }
      else if (action === 'face-retry') {
        faceFailure = false;
        runAnalysis(false);
      }
      else if (action === 'face-create-plan') buildDraftFromFace();
      else if (action === 'delete-checkin') {
        state.checkins = state.checkins.filter((c) => c.id !== id);
        save();
        renderCurrent();
        toast('Check-in deleted.');
      }
      else if (action === 'export-notes') exportNotes();
      else if (action === 'export-all') exportAll();
      else if (action === 'delete-all') { confirmDelete = true; renderSettings(); }
      else if (action === 'delete-all-cancel') { confirmDelete = false; renderSettings(); }
      else if (action === 'delete-all-confirm') deleteAllData();
      else if (action === 'guide-q') chooseGuide(id);
      else if (action === 'hair-step-add') addHairStep(trigger.dataset.day);
      else if (action === 'hair-step-remove') removeHairStep(trigger.dataset.day, Number(trigger.dataset.step));
      else if (action === 'hair-product-remove') removeHairProduct(id);
      else if (action === 'hair-checkin-remove') removeHairCheckin(id);
      else if (action === 'diet-hydration-remove') removeDietHydration(id);
      else if (action === 'diet-shopping-toggle') toggleDietShopping(id);
      else if (action === 'diet-shopping-remove') removeDietShopping(id);
      else if (action === 'training-session-remove') removeTrainingSession(id);
      else if (action === 'skincare-product-remove') removeSkincareProduct(id);
      else if (action === 'hygiene-product-remove') removeHygieneProduct(id);
      else if (action === 'hygiene-routine-up') moveHygieneRoutine(trigger.dataset.list, id, -1);
      else if (action === 'hygiene-routine-down') moveHygieneRoutine(trigger.dataset.list, id, 1);
      else if (action === 'hygiene-routine-remove') removeHygieneRoutine(trigger.dataset.list, id);
      else if (action === 'hygiene-replenish-remove') removeHygieneReplenish(id);
      else if (action === 'fashion-item-remove') removeFashionItem(id);
      else if (action === 'fashion-outfit-remove') removeFashionOutfit(id);
      else if (action === 'puberty-term-remove') removePubertyTerm(id);
      else if (action === 'puberty-resource-remove') removePubertyResource(id);
      else if (action === 'puberty-question-remove') removePubertyQuestion(id);
      else if (action === 'pharmacology-note-remove') removePharmacologyNote(id);
      else if (action === 'pharmacology-term-remove') removePharmacologyTerm(id);
      else if (action === 'pharmacology-question-remove') removePharmacologyQuestion(id);
      else if (action === 'endocrinology-term-remove') removeEndocrinologyTerm(id);
      else if (action === 'endocrinology-question-remove') removeEndocrinologyQuestion(id);
    });

    $('#setup-back').addEventListener('click', setupBack);
    $('#setup-skip').addEventListener('click', setupSkip);
    $('#setup-primary').addEventListener('click', setupNext);
    $('#setup-load-sample').addEventListener('click', loadSampleProfile);

    $('#setup-form').addEventListener('input', (event) => {
      const target = event.target;
      if (target.name === 'priority') return;
      readSetupInputs();
      save();
    });

    $('#setup-form').addEventListener('change', (event) => {
      const target = event.target;
      if (target.name === 'priority') {
        const checked = $$('input[name="priority"]:checked');
        if (checked.length > 3) {
          target.checked = false;
          toast('Choose up to 3 priorities.');
        }
        readSetupInputs();
        save();
        updatePriorityCount();
        return;
      }
      if (target.id === 'no-cost') {
        const budget = $('#budget');
        if (budget) budget.disabled = target.checked;
      }
      readSetupInputs();
      save();
    });

    $('#settings-btn').addEventListener('click', () => showView('settings'));

    document.addEventListener('change', (event) => {
      if (event.target.matches('#habit-date, #habit-week-date')) {
        selectHabitDate(event.target.form, event.target.value);
      }
    });

    document.addEventListener('submit', (event) => {
      if (event.target.matches('[data-form="habit-day"], [data-form="habit-week"]')) {
        event.preventDefault();
        saveHabitEntry(event.target);
      } else if (event.target.matches('[data-form="checkin"]')) {
        event.preventDefault();
        saveCheckin(event.target);
      } else if (event.target.matches('[data-form="hair-product"]')) {
        event.preventDefault();
        saveHairProduct();
      } else if (event.target.matches('[data-form="hair-checkin"]')) {
        event.preventDefault();
        saveHairCheckin();
      } else if (event.target.matches('[data-form="diet-day"]')) {
        event.preventDefault();
        saveDietDay(event.target);
      } else if (event.target.matches('[data-form="diet-hydration"]')) {
        event.preventDefault();
        saveDietHydration();
      } else if (event.target.matches('[data-form="diet-shopping"]')) {
        event.preventDefault();
        addDietShopping();
      } else if (event.target.matches('[data-form="training-day"]')) {
        event.preventDefault();
        saveTrainingDay(event.target);
      } else if (event.target.matches('[data-form="training-session"]')) {
        event.preventDefault();
        saveTrainingSession();
      } else if (event.target.matches('[data-form="skincare-product"]')) {
        event.preventDefault();
        saveSkincareProduct();
      } else if (event.target.matches('[data-form="skincare-product-edit"]')) {
        event.preventDefault();
        updateSkincareProduct(event.target);
      } else if (event.target.matches('[data-form="hygiene-product"]')) {
        event.preventDefault();
        saveHygieneProduct();
      } else if (event.target.matches('[data-form="hygiene-product-edit"]')) {
        event.preventDefault();
        updateHygieneProduct(event.target);
      } else if (event.target.matches('[data-form="hygiene-routine"]')) {
        event.preventDefault();
        addHygieneRoutine(event.target);
      } else if (event.target.matches('[data-form="hygiene-replenish"]')) {
        event.preventDefault();
        addHygieneReplenish();
      } else if (event.target.matches('[data-form="fashion-item"]')) {
        event.preventDefault();
        saveFashionItem();
      } else if (event.target.matches('[data-form="fashion-item-edit"]')) {
        event.preventDefault();
        updateFashionItem(event.target);
      } else if (event.target.matches('[data-form="fashion-outfit"]')) {
        event.preventDefault();
        saveFashionOutfit();
      } else if (event.target.matches('[data-form="puberty-term"]')) {
        event.preventDefault();
        savePubertyTerm();
      } else if (event.target.matches('[data-form="puberty-term-edit"]')) {
        event.preventDefault();
        updatePubertyTerm(event.target);
      } else if (event.target.matches('[data-form="puberty-resource"]')) {
        event.preventDefault();
        savePubertyResource();
      } else if (event.target.matches('[data-form="puberty-question"]')) {
        event.preventDefault();
        savePubertyQuestion();
      } else if (event.target.matches('[data-form="puberty-question-edit"]')) {
        event.preventDefault();
        updatePubertyQuestion(event.target);
      } else if (event.target.matches('[data-form="pharmacology-note"]')) {
        event.preventDefault();
        savePharmacologyNote();
      } else if (event.target.matches('[data-form="pharmacology-note-edit"]')) {
        event.preventDefault();
        updatePharmacologyNote(event.target);
      } else if (event.target.matches('[data-form="pharmacology-term"]')) {
        event.preventDefault();
        savePharmacologyTerm();
      } else if (event.target.matches('[data-form="pharmacology-term-edit"]')) {
        event.preventDefault();
        updatePharmacologyTerm(event.target);
      } else if (event.target.matches('[data-form="pharmacology-question"]')) {
        event.preventDefault();
        savePharmacologyQuestion();
      } else if (event.target.matches('[data-form="pharmacology-question-edit"]')) {
        event.preventDefault();
        updatePharmacologyQuestion(event.target);
      } else if (event.target.matches('[data-form="endocrinology-term"]')) {
        event.preventDefault();
        saveEndocrinologyTerm();
      } else if (event.target.matches('[data-form="endocrinology-term-edit"]')) {
        event.preventDefault();
        updateEndocrinologyTerm(event.target);
      } else if (event.target.matches('[data-form="endocrinology-question"]')) {
        event.preventDefault();
        saveEndocrinologyQuestion();
      } else if (event.target.matches('[data-form="endocrinology-question-edit"]')) {
        event.preventDefault();
        updateEndocrinologyQuestion(event.target);
      } else if (event.target.matches('[data-form="charisma-practice"]')) {
        event.preventDefault();
        saveCharismaPractice();
      } else if (event.target.matches('[data-form="charisma-practice-edit"]')) {
        event.preventDefault();
        updateCharismaPractice(event.target);
      } else if (event.target.matches('[data-form="charisma-journal"]')) {
        event.preventDefault();
        saveCharismaJournal();
      } else if (event.target.matches('[data-form="charisma-journal-edit"]')) {
        event.preventDefault();
        updateCharismaJournal(event.target);
      } else if (event.target.matches('[data-form="charisma-week"]')) {
        event.preventDefault();
        saveCharismaWeek(event.target);
      } else if (event.target.matches('[data-form="debloat-journal"]')) {
        event.preventDefault();
        saveDebloatJournal();
      } else if (event.target.matches('[data-form="debloat-journal-edit"]')) {
        event.preventDefault();
        updateDebloatJournal(event.target);
      } else if (event.target.matches('[data-form="debloat-routine"]')) {
        event.preventDefault();
        saveDebloatRoutine(event.target);
      } else if (event.target.matches('[data-form="debloat-week"]')) {
        event.preventDefault();
        saveDebloatWeek(event.target);
      } else if (event.target.matches('[data-form="evidence-claim"]')) {
        event.preventDefault();
        saveEvidenceClaim();
      } else if (event.target.matches('[data-form="evidence-claim-edit"]')) {
        event.preventDefault();
        updateEvidenceClaim(event.target);
      } else if (event.target.matches('[data-form="evidence-source-add"]')) {
        event.preventDefault();
        addEvidenceSource(event.target);
      } else if (event.target.matches('[data-form="evidence-source-edit"]')) {
        event.preventDefault();
        updateEvidenceSource(event.target);
      } else if (event.target.matches('[data-form="evidence-question"]')) {
        event.preventDefault();
        saveEvidenceQuestion();
      } else if (event.target.matches('[data-form="evidence-question-edit"]')) {
        event.preventDefault();
        updateEvidenceQuestion(event.target);
      }
    });

    document.addEventListener('input', (event) => {
      const input = event.target.closest('[data-hair-day]');
      if (!input) return;
      const entry = state.hair.routine.find((d) => d.day === input.dataset.hairDay);
      if (!entry) return;
      const index = Number(input.dataset.hairStep);
      if (!Number.isInteger(index) || index < 0 || index >= entry.steps.length) return;
      entry.steps[index] = input.value.slice(0, 90);
      save();
    });

    document.addEventListener('input', (event) => {
      if (event.target.id !== 'endo-term-search') return;
      endoTermQuery = event.target.value;
      applyEndocrinologyTermFilter();
    });

    document.addEventListener('change', (event) => {
      const rest = event.target.closest('[data-training-rest]');
      if (!rest) return;
      const form = rest.closest('form[data-form="training-day"]');
      if (form) saveTrainingDay(form, { rest: true });
    });

    document.addEventListener('change', (event) => {
      const step = event.target.closest('[data-skincare-step]');
      if (step) { toggleSkincareStep(step); return; }
      const text = event.target.closest('[data-skincare-step-text]');
      if (text) saveSkincareStepText(text);
    });

    document.addEventListener('change', (event) => {
      const routine = event.target.closest('[data-hygiene-routine-text]');
      if (routine) { saveHygieneRoutineText(routine); return; }
      const low = event.target.closest('[data-hygiene-low]');
      if (low) { toggleHygieneLow(low); return; }
      const restocked = event.target.closest('[data-hygiene-restocked]');
      if (restocked) toggleHygieneRestocked(restocked);
    });

    document.addEventListener('change', (event) => {
      const read = event.target.closest('[data-puberty-resource-read]');
      if (read) { togglePubertyResourceRead(read); return; }
      const status = event.target.closest('[data-puberty-question-status]');
      if (status) setPubertyQuestionStatus(status);
    });

    document.addEventListener('change', (event) => {
      const status = event.target.closest('[data-pharmacology-question-status]');
      if (status) setPharmacologyQuestionStatus(status);
    });

    document.addEventListener('change', (event) => {
      const status = event.target.closest('[data-endocrinology-question-status]');
      if (status) setEndocrinologyQuestionStatus(status);
    });

    document.addEventListener('change', (event) => {
      if (event.target.id === 'charisma-week-date') {
        selectCharismaWeek(event.target.form, event.target.value);
        return;
      }
      const habit = event.target.closest('[data-charisma-habit]');
      if (habit) {
        const form = habit.closest('form[data-form="charisma-week"]');
        if (form) saveCharismaWeek(form);
      }
    });

    document.addEventListener('change', (event) => {
      if (event.target.id === 'debloat-routine-date') {
        selectDebloatDay(event.target.form, event.target.value);
        return;
      }
      if (event.target.id === 'debloat-week-date') {
        selectDebloatWeek(event.target.form, event.target.value);
        return;
      }
      const routine = event.target.closest('[data-debloat-routine]');
      if (routine) {
        const form = routine.closest('form[data-form="debloat-routine"]');
        if (form) saveDebloatRoutine(form);
      }
    });

    document.addEventListener('change', (event) => {
      const box = event.target.closest('[data-evidence-check]');
      if (box) { toggleEvidenceCheck(box); return; }
      const status = event.target.closest('[data-evidence-question-status]');
      if (status) setEvidenceQuestionStatus(status);
    });

    document.addEventListener('change', (event) => {
      const input = event.target.closest('[data-edit-field]');
      if (!input) return;
      const action = state.plan.actions.find((a) => a.id === input.dataset.editId);
      if (!action) return;
      if (input.dataset.editField === 'title') {
        const value = input.value.trim().slice(0, 90);
        if (!value) { input.value = action.title; return; }
        action.title = value;
      }
      if (input.dataset.editField === 'day') action.day = input.value;
      save();
      const card = input.closest('.plan-card');
      const heading = card ? card.querySelector('h3') : null;
      if (heading) heading.textContent = action.title;
      toast('Action updated and saved.');
    });

    window.addEventListener('storage', (event) => {
      if (event.key === KEY) {
        state = loadState();
        renderCurrent();
      } else if (event.key === HYGIENE_KEY) {
        hygiene = loadHygiene();
        renderCurrent();
      } else if (event.key === FASHION_KEY) {
        fashion = loadFashion();
        renderCurrent();
      } else if (event.key === PUBERTY_KEY) {
        puberty = loadPuberty();
        renderCurrent();
      } else if (event.key === PHARMACOLOGY_KEY) {
        pharmacology = loadPharmacology();
        renderCurrent();
      } else if (event.key === ENDOCRINOLOGY_KEY) {
        endocrinology = loadEndocrinology();
        renderCurrent();
      } else if (event.key === CHARISMA_KEY) {
        charisma = loadCharisma();
        renderCurrent();
      } else if (event.key === DEBLOAT_KEY) {
        debloating = loadDebloating();
        renderCurrent();
      } else if (event.key === EVIDENCE_KEY) {
        evidence = loadEvidence();
        renderCurrent();
      }
    });
  }

  /* ---------- Boot ---------- */

  function boot() {
    if (!storageOk) {
      const warning = $('#storage-warning');
      if (warning) warning.hidden = false;
    }
    bindEvents();
    syncSetupFields();
    if (!state.setup.completed) {
      showView('setup');
      showSetupStep(setupStep(), { save: false });
      syncSetupFields();
    } else {
      showView('today');
    }
    window.addEventListener('hashchange', applyDeepLink);
    applyDeepLink();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
