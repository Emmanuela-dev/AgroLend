/**
 * Africa's Talking SDK wrapper.
 *
 * In sandbox mode set AT_USERNAME=sandbox and use any test phone number.
 * Switch to production by setting your real AT_USERNAME and AT_API_KEY.
 *
 * The SDK is initialized lazily so the server can still start if .env
 * is not yet configured — it will only fail when an SMS is actually sent.
 */
const AfricasTalking = require('africastalking');

let _sms = null;

function getSMS() {
  if (!_sms) {
    const apiKey = process.env.AT_API_KEY;
    const username = process.env.AT_USERNAME;

    if (!apiKey || !username) {
      throw new Error(
        'Africa\'s Talking credentials missing.\n' +
        'Set AT_API_KEY and AT_USERNAME in your .env file.\n' +
        'Use AT_USERNAME=sandbox for local testing.'
      );
    }

    const at = AfricasTalking({ apiKey, username });
    _sms = at.SMS;
  }
  return _sms;
}

module.exports = {
  get sms() { return getSMS(); },
};
