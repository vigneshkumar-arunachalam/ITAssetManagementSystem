const { TicketIssueTypeMaster } = require('../models');
// GET /ASSETAPI/api/ticket-issue-types?ticketCategoryId=1
exports.getIssueTypesBySubCategory = async (req, res) => {
    try {

        const { ticketCategoryId } = req.query;
        const whereClause = { isActive: true };
        if (ticketCategoryId) {
            whereClause.ticketCategoryId = ticketCategoryId;
        }
        const issueTypes = await TicketIssueTypeMaster.findAll({
            where: whereClause,
            attributes: ['id', 'ticketCategoryId', 'issueTypeName'],
            order: [['id', 'ASC']],
        });
        res.json({ success: true, data: issueTypes, message: 'Issue types fetched successfully' });
    }
    catch (error) {
        console.error('Error fetching issue types by sub-category:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error', error: error.message });
    }
}