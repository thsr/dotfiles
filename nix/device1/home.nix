{ ... }:

{
  imports = [ ../home.nix ];

  xdg.mimeApps = {
    enable = true;
    defaultApplications."inode/directory" = [ "dev.noctalia.luciole.desktop" ];
  };

  programs.git.settings.user.signingkey = "470880335232BAF5!";
  programs.git.settings.commit.gpgsign = true;

  # %%% don't touch %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
  home.stateVersion = "26.05";
}
