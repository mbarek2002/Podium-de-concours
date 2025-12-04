import express from 'express';
import Team from '../models/Team.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { broadcastTeamUpdate } from '../services/socketService.js';

const router = express.Router();

// GET /teams - Public endpoint, sorted by score
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().sort({ score: -1, updatedAt: -1 });
    res.json(teams);
  } catch (error) {
    console.error('Error fetching teams:', error);
    res.status(500).json({ error: 'Failed to fetch teams' });
  }
});

// POST /teams - Admin only
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, logoUrl, score, progress } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }

    const team = new Team({
      name,
      logoUrl: logoUrl || '',
      score: score || 0,
      progress: progress || 0
    });

    await team.save();
    
    // Broadcast team creation
    const allTeams = await Team.find().sort({ score: -1, updatedAt: -1 });
    broadcastTeamUpdate('teamCreated', team);
    broadcastTeamUpdate('teamsUpdated', allTeams);
    
    res.status(201).json(team);
  } catch (error) {
    console.error('Error creating team:', error);
    if (error.code === 11000) {
      res.status(400).json({ error: 'Team name already exists' });
    } else {
      res.status(500).json({ error: 'Failed to create team' });
    }
  }
});

// PUT /teams/:id - Admin only
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { score, progress, name, logoUrl } = req.body;
    const updateData = { updatedAt: new Date() };

    if (score !== undefined) updateData.score = score;
    if (progress !== undefined) updateData.progress = Math.max(0, Math.min(100, progress));
    if (name !== undefined) updateData.name = name;
    if (logoUrl !== undefined) updateData.logoUrl = logoUrl;

    const team = await Team.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    // Broadcast team update
    const allTeams = await Team.find().sort({ score: -1, updatedAt: -1 });
    broadcastTeamUpdate('teamUpdated', team);
    broadcastTeamUpdate('teamsUpdated', allTeams);

    res.json(team);
  } catch (error) {
    console.error('Error updating team:', error);
    res.status(500).json({ error: 'Failed to update team' });
  }
});

// DELETE /teams/:id - Admin only
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);

    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    // Broadcast team deletion
    const allTeams = await Team.find().sort({ score: -1, updatedAt: -1 });
    broadcastTeamUpdate('teamDeleted', { id: team._id });
    broadcastTeamUpdate('teamsUpdated', allTeams);

    res.json({ message: 'Team deleted successfully', team });
  } catch (error) {
    console.error('Error deleting team:', error);
    res.status(500).json({ error: 'Failed to delete team' });
  }
});

export default router;

