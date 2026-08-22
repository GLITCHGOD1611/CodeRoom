const Workspace = require("../models/Workspace");
const User = require("../models/User");

/*
|--------------------------------------------------------------------------
| CREATE WORKSPACE
|--------------------------------------------------------------------------
*/

const createWorkspace = async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Workspace name is required",
      });
    }

    const workspace = await Workspace.create({
      name: name.trim(),
      description: description
        ? description.trim()
        : "",
      owner: req.user._id,
      members: [req.user._id],
      isPublic: Boolean(isPublic),
    });

    return res.status(201).json({
      success: true,
      message: "Workspace created successfully",
      workspace,
    });
  } catch (error) {
    console.error(
      "Create Workspace Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create workspace",
    });
  }
};

/*
|--------------------------------------------------------------------------
| GET USER WORKSPACES
|--------------------------------------------------------------------------
*/

const getWorkspaces = async (req, res) => {
  try {
    const userId = req.user._id;

    const workspaces = await Workspace.find({
      $or: [
        { owner: userId },
        { members: userId },
      ],
    })
      .populate(
        "owner",
        "username email"
      )
      .populate(
        "members",
        "username email"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: workspaces.length,
      workspaces,
    });
  } catch (error) {
    console.error(
      "Get Workspaces Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get workspaces",
    });
  }
};

/*
|--------------------------------------------------------------------------
| GET WORKSPACE BY ID
|--------------------------------------------------------------------------
*/

const getWorkspaceById = async (req, res) => {
  try {
    const { id } = req.params;

    const workspace = await Workspace.findById(id)
      .populate(
        "owner",
        "username email"
      )
      .populate(
        "members",
        "username email"
      );

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    const userId =
      req.user._id.toString();

    const isOwner =
      workspace.owner._id.toString() ===
      userId;

    const isMember =
      workspace.members.some(
        (member) =>
          member._id.toString() === userId
      );

    /*
    | Public workspace can be viewed
    */

    if (
      !workspace.isPublic &&
      !isOwner &&
      !isMember
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this workspace",
      });
    }

    return res.status(200).json({
      success: true,
      workspace,
    });
  } catch (error) {
    console.error(
      "Get Workspace Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to get workspace",
    });
  }
};

/*
|--------------------------------------------------------------------------
| UPDATE WORKSPACE
|--------------------------------------------------------------------------
*/

const updateWorkspace = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      description,
      isPublic,
    } = req.body;

    const workspace =
      await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    /*
    | Only owner can update workspace
    */

    if (
      workspace.owner.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Only the workspace owner can update it",
      });
    }

    if (
      name !== undefined
    ) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message:
            "Workspace name cannot be empty",
        });
      }

      workspace.name =
        name.trim();
    }

    if (
      description !== undefined
    ) {
      workspace.description =
        description.trim();
    }

    if (
      isPublic !== undefined
    ) {
      workspace.isPublic =
        Boolean(isPublic);
    }

    await workspace.save();

    return res.status(200).json({
      success: true,
      message:
        "Workspace updated successfully",
      workspace,
    });
  } catch (error) {
    console.error(
      "Update Workspace Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update workspace",
    });
  }
};

/*
|--------------------------------------------------------------------------
| DELETE WORKSPACE
|--------------------------------------------------------------------------
*/

const deleteWorkspace = async (req, res) => {
  try {
    const { id } = req.params;

    const workspace =
      await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message: "Workspace not found",
      });
    }

    /*
    | Only owner can delete
    */

    if (
      workspace.owner.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Only the workspace owner can delete it",
      });
    }

    await Workspace.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message:
        "Workspace deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete Workspace Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete workspace",
    });
  }
};

/*
|--------------------------------------------------------------------------
| ADD MEMBER
|--------------------------------------------------------------------------
*/

const addMember = async (req, res) => {
  try {
    const { id } = req.params;

    /*
    | Accept username from body
    */

    const {
      username,
    } = req.body;

    if (
      !username ||
      !username.trim()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Username is required",
      });
    }

    /*
    | Find workspace
    */

    const workspace =
      await Workspace.findById(id);

    if (!workspace) {
      return res.status(404).json({
        success: false,
        message:
          "Workspace not found",
      });
    }

    /*
    | Only owner can add members
    */

    if (
      workspace.owner.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Only the workspace owner can add members",
      });
    }

    /*
    | Find user
    */

    const member =
      await User.findOne({
        username:
          username.trim(),
      });

    if (!member) {
      return res.status(404).json({
        success: false,
        message:
          "User not found",
      });
    }

    /*
    | Check if already member
    */

    const alreadyMember =
      workspace.members.some(
        (userId) =>
          userId.toString() ===
          member._id.toString()
      );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message:
          "User is already a member",
      });
    }

    /*
    | Add member
    */

    workspace.members.push(
      member._id
    );

    await workspace.save();

    return res.status(200).json({
      success: true,
      message:
        "Member added successfully",
      member: {
        _id: member._id,
        username: member.username,
      },
    });
  } catch (error) {
    console.error(
      "Add Member Error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to add member",
    });
  }
};

/*
|--------------------------------------------------------------------------
| EXPORT CONTROLLERS
|--------------------------------------------------------------------------
*/

module.exports = {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
  addMember,
};