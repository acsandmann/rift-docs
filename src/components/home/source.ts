// Excerpts of src/layout_engine, shown in the demo's Zed window. `start` is the first line's number there.
export const source: Record<string, { path: string; start: number; text: string }> = {
  "scrolling.rs": {
    path: "src/layout_engine/systems/scrolling.rs", start: 381,
    text: String.raw`fn proportional_width(view: f64, gap: f64, ratio: f64) -> f64 {
    ((view + gap) * ratio - gap).max(1.0)
}

fn width_ratio(view: f64, gap: f64, width: f64) -> f64 { (width + gap) / (view + gap).max(1.0) }

fn clamp_ratio(ratio: f64, settings: &ScrollingLayoutSettings) -> f64 {
    let min = settings.min_column_width_ratio.max(0.05);
    let max = settings.max_column_width_ratio.max(min);
    if ratio.is_finite() {
        ratio.clamp(min, max)
    } else {
        min
    }
}

// Adapted from niri's compute_new_view_offset, using an absolute camera.
// Rift's outer gaps already reserve padding, including at both strip boundaries.
fn fit_offset(current: f64, view: f64, column: ColumnGeometry) -> f64 {
    let left = column.world_x;
    if column.width >= view {
        return left;
    }
    current.clamp(left + column.width - view, left)
}

fn centered_offset(view: f64, column: ColumnGeometry) -> f64 {
    column.world_x - (view - column.width).max(0.0) / 2.0
}`,
  },
  "bsp.rs": {
    path: "src/layout_engine/systems/bsp.rs", start: 380,
    text: String.raw`impl BspLayoutSystem {
    fn kind(&self, node: NodeId) -> &NodeKind { &self.nodes[node].kind }

    fn kind_mut(&mut self, node: NodeId) -> &mut NodeKind { &mut self.nodes[node].kind }

    fn make_node(&mut self, kind: NodeKind) -> NodeId {
        self.nodes.insert(Node { parent: None, kind })
    }

    fn parent(&self, node: NodeId) -> Option<NodeId> { self.nodes[node].parent }

    fn children(&self, node: NodeId) -> Option<[NodeId; 2]> {
        match self.kind(node) {
            NodeKind::Split { children, .. } => Some(*children),
            NodeKind::Leaf { .. } => None,
        }
    }

    fn first_child(&self, node: NodeId) -> Option<NodeId> { Some(self.children(node)?[0]) }

    fn child_iter(&self, node: NodeId) -> impl DoubleEndedIterator<Item = NodeId> {
        self.children(node).into_iter().flatten()
    }

    fn ancestors(&self, node: NodeId) -> impl Iterator<Item = NodeId> + '_ {
        std::iter::successors(Some(node), |&node| self.parent(node))
    }

    fn preorder(&self, root: NodeId) -> impl Iterator<Item = NodeId> + '_ {
        std::iter::successors(Some(root), move |&node| {
            self.first_child(node).or_else(|| {
                self.ancestors(node)`,
  },
  "master_stack.rs": {
    path: "src/layout_engine/systems/master_stack.rs", start: 126,
    text: String.raw`    fn root_orientation(&self) -> Orientation {
        match self.settings.master_side {
            MasterStackSide::Left | MasterStackSide::Right => Orientation::Horizontal,
            MasterStackSide::Top | MasterStackSide::Bottom => Orientation::Vertical,
        }
    }

    fn container_orientation(&self) -> Orientation {
        match self.root_orientation() {
            Orientation::Horizontal => Orientation::Vertical,
            Orientation::Vertical => Orientation::Horizontal,
        }
    }

    fn master_orientation(&self) -> Orientation {
        self.settings.master_arrangement.unwrap_or_else(|| self.container_orientation())
    }

    fn stack_orientation(&self) -> Orientation {
        self.settings.stack_arrangement.unwrap_or_else(|| self.container_orientation())
    }

    fn master_first(&self) -> bool {
        matches!(
            self.settings.master_side,
            MasterStackSide::Left | MasterStackSide::Top
        )
    }

    fn count_windows(&self, container: NodeId) -> usize {
        if self.tiles.window_at(container).is_some() {
            return 1;
        }
        container`,
  },
  "stack.rs": {
    path: "src/layout_engine/systems/stack.rs", start: 45,
    text: String.raw`impl Stack {
    fn active_index(&self, inactive: &HashSet<WindowId>) -> Option<usize> {
        self.members
            .iter()
            .position(|m| Some(m.id) == self.active && !inactive.contains(&m.window))
            .or_else(|| self.members.iter().position(|m| !inactive.contains(&m.window)))
    }

    fn visible_index(&self, inactive: &HashSet<WindowId>) -> Option<usize> {
        if self.root_selected {
            self.members.iter().position(|m| !inactive.contains(&m.window))
        } else {
            self.active_index(inactive)
        }
    }

    fn retain(&mut self, keep: impl Fn(&Member) -> bool) {
        if let Some(index) = self.members.iter().position(|m| Some(m.id) == self.active)
            && !keep(&self.members[index])
        {
            self.active = self.members[index + 1..]
                .iter()
                .find(|m| keep(m))
                .or_else(|| self.members[..index].iter().rev().find(|m| keep(m)))
                .map(|m| m.id);
            self.root_selected = false;
        }
        self.members.retain(keep);
    }

    fn remove(&mut self, window: WindowId) { self.retain(|member| member.window != window); }

    fn insert(&mut self, member: Member, after_selection: bool) {`,
  },
  "floating.rs": {
    path: "src/layout_engine/floating.rs", start: 7,
    text: String.raw`pub(crate) enum FloatingFullscreenKind {
    Full,
    WithinGaps,
}

#[derive(Serialize, Deserialize, Default)]
pub(crate) struct FloatingManager {
    floating_windows: BTreeSet<WindowId>,
    last_floating_focus: Option<WindowId>,
    #[serde(skip)]
    fullscreen_windows: HashMap<WindowId, FloatingFullscreenKind>,
}

impl FloatingManager {
    pub(crate) fn new() -> Self { Self::default() }

    pub(crate) fn is_floating(&self, window_id: WindowId) -> bool {
        self.floating_windows.contains(&window_id)
    }

    /// Saved floating windows leave the live marker set: they exist as restoration candidates
    /// until they match a window.
    pub(crate) fn take_persisted_windows(&mut self) -> BTreeSet<WindowId> {
        std::mem::take(&mut self.floating_windows)
    }`,
  },
};
