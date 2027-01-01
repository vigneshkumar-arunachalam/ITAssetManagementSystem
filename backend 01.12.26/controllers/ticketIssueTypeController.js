const { Op } = require('sequelize');
const { TicketIssueTypeMaster, EmployeeMaster } = require('../models');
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

// GET /ASSETAPI/api/ticket-issue-types?ticketCategoryId=1&ticketSubCategoryId=1
// Get issue types filtered by Category & Sub-Category
exports.getIssueTypes = async (req, res) => {
    try {

        const { ticketCategoryId, ticketSubCategoryId } = req.query;
        const whereClause = { isActive: true };
        if (ticketCategoryId) {
            whereClause.ticketCategoryId = ticketCategoryId;

        }

        if (ticketSubCategoryId) {
            whereClause[Op.or] = [
                { ticketSubCategoryId: ticketSubCategoryId },
                { ticketSubCategoryId: null },
            ]
        }

        // const issueTypes=await TicketIssueTypeMaster.findAll(
        //     {
        //         where:whereClause,
        //         attributes:['id','ticketCategoryId','ticketSubCategoryId',
        //             'issueTypeName','priority','ITClosingDay','ITResourceId'],
        //         order:[['id','ASC']]
        //     }
        // );
        const issueTypes = await TicketIssueTypeMaster.findAll({
            where: whereClause,
            attributes: [
                'id',
                'ticketCategoryId',
                'ticketSubCategoryId',
                'issueTypeName',
                'priority',
                'ITClosingDay',
                'ITResourceId',
            ],
            order: [
                [
                    TicketIssueTypeMaster.sequelize.literal(
                        "CASE WHEN LOWER(LTRIM(RTRIM([issueTypeName]))) LIKE 'other%' THEN 1 ELSE 0 END"
                    ),
                    'ASC',
                ],
                ['issueTypeName', 'ASC'],
            ],
        });

        return res.status(200).json({
            success: true,
            message: 'Issue types fetched successfully',
            data: issueTypes,

        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error fetching issue types',
            error: error.message,
        })

    }
}

// GET IT Department Employees(departmentId=97)
exports.getITResources = async (req, res) => {
    try {
        const itEmployees = await EmployeeMaster.findAll({
            where: { departmentId: 97 },
            attributes: ['id', 'employeeName', 'employeeCode', 'email', 'locationId'],
            order: [['employeeName', 'ASC']]
        });
        return res.status(200).json({
            success: true,
            message: 'IT resources fetched successfully',
            data: itEmployees,

        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error fetching IT resources',
            error: error.message,
        });

    }
}

