// Only enable the public launch build deliberately. Local development stays a demo.
export const live = import.meta.env.PROD && import.meta.env.PUBLIC_SITE_MODE === 'production';
