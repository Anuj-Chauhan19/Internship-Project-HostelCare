const Counter = require("../models/counter.js");

class CounterService {
  /**
   * Get the next sequence number for enrollment ID
   * @param {String} counterName - Counter name (e.g., 'enrollment-block-A')
   * @returns {Number} - Next sequence number
   */
  static async getNextSequenceNumber(counterName) {
    try {
      const counter = await Counter.findOneAndUpdate(
        { name: counterName },
        { $inc: { value: 1 } },
        { new: true, upsert: true } // Create if doesn't exist
      );
      return counter.value;
    } catch (error) {
      throw new Error(`Failed to get sequence number: ${error.message}`);
    }
  }

  /**
   * Reset counter to a specific value
   * @param {String} counterName - Counter name
   * @param {Number} value - Value to set
   */
  static async resetCounter(counterName, value = 0) {
    try {
      await Counter.updateOne(
        { name: counterName },
        { value: value },
        { upsert: true }
      );
    } catch (error) {
      throw new Error(`Failed to reset counter: ${error.message}`);
    }
  }

  /**
   * Get current counter value
   * @param {String} counterName - Counter name
   * @returns {Number} - Current counter value
   */
  static async getCounterValue(counterName) {
    try {
      const counter = await Counter.findOne({ name: counterName });
      return counter ? counter.value : 0;
    } catch (error) {
      throw new Error(`Failed to get counter value: ${error.message}`);
    }
  }

  /**
   * Delete a counter
   * @param {String} counterName - Counter name
   */
  static async deleteCounter(counterName) {
    try {
      await Counter.deleteOne({ name: counterName });
    } catch (error) {
      throw new Error(`Failed to delete counter: ${error.message}`);
    }
  }
}

module.exports = CounterService;
