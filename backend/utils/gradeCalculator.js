/**
 * Grade Calculator Utility
 * Calculates letter grades and pass/fail status based on percentage
 */

/**
 * Calculate grade based on percentage
 * @param {number} percentage - The percentage score
 * @returns {object} - { grade, description, color }
 */
function calculateGrade(percentage) {
  if (percentage >= 90) return { grade: 'O',  description: 'Outstanding',   color: 'purple' };
  if (percentage >= 80) return { grade: 'A+', description: 'Excellent',     color: 'green'  };
  if (percentage >= 70) return { grade: 'A',  description: 'Very Good',     color: 'cyan'   };
  if (percentage >= 60) return { grade: 'B+', description: 'Good',          color: 'blue'   };
  if (percentage >= 50) return { grade: 'B',  description: 'Above Average', color: 'yellow' };
  if (percentage >= 40) return { grade: 'C',  description: 'Average',       color: 'orange' };
  return { grade: 'F', description: 'Fail', color: 'red' };
}

/**
 * Determine if a student passed a subject
 * @param {number} marksObtained - Marks scored by student
 * @param {number} maxMarks - Maximum marks for the subject
 * @returns {boolean}
 */
function isPass(marksObtained, maxMarks) {
  return marksObtained >= 0.4 * maxMarks;
}

/**
 * Calculate overall result summary for a marksheet
 * @param {Array} results - Array of result objects with marks_obtained and max_marks
 * @returns {object} - { totalObtained, totalMax, percentage, grade, overallPass }
 */
function calculateOverallResult(results) {
  if (!results || results.length === 0) {
    return { totalObtained: 0, totalMax: 0, percentage: 0, grade: 'N/A', overallPass: false };
  }

  const totalObtained = results.reduce((sum, r) => sum + parseFloat(r.marks_obtained), 0);
  const totalMax = results.reduce((sum, r) => sum + parseInt(r.max_marks), 0);
  const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
  const gradeInfo = calculateGrade(percentage);
  const overallPass = results.every(r => isPass(parseFloat(r.marks_obtained), parseInt(r.max_marks)));

  return {
    totalObtained: parseFloat(totalObtained.toFixed(2)),
    totalMax,
    percentage: parseFloat(percentage.toFixed(2)),
    ...gradeInfo,
    overallPass,
  };
}

module.exports = { calculateGrade, isPass, calculateOverallResult };
